import { NextResponse, type NextRequest } from "next/server";
import { logger } from "@/lib/logger";
import { resolveTenant } from "@/lib/redis";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";
import { tenantNotFoundResponse } from "@/lib/tenant-not-found";

/**
 * Multi-tenant request interception (Next.js 16 `proxy` convention; replaces `middleware.ts`).
 *
 *  - root domain / www      -> (marketing), /login, /register and /dashboard (served as-is)
 *  - app.<root domain>      -> /dashboard/... (plus /login and /register)
 *  - /dashboard/**          -> requires a valid session cookie (else redirect to /login)
 *  - anything else          -> resolveTenant(hostname) -> /_sites/<siteId>/...
 *
 * `/_sites/**` is an internal route; it is never reachable by a direct request.
 * The folder is `src/app/%5Fsites` because a plain `_sites` folder would be a private (non-routable) folder.
 */

const INTERNAL_PREFIX = "/_sites";
function stripPort(host: string): string {
  return host.toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
}

const rootHostname = stripPort(process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000");
const appHostname = `app.${rootHostname}`;
const marketingHostnames = new Set([
  rootHostname,
  `www.${rootHostname}`,
  ...(process.env.NODE_ENV === "production" ? [] : ["127.0.0.1"]),
]);

const AUTH_PAGES = new Set(["/login", "/register"]);

function rewriteTo(request: NextRequest, pathname: string): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.rewrite(url);
}

function isDashboardPath(pathname: string): boolean {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
}

/**
 * Optimistic auth (signature + expiry of the session JWT only, no DB): unauthenticated visitors to
 * /dashboard go to /login, signed-in visitors skip the auth pages. Pages and Server Actions still
 * verify the user against the database.
 */
async function authRedirect(request: NextRequest, effectivePath: string): Promise<NextResponse | null> {
  const isDashboard = isDashboardPath(effectivePath);
  const isAuthPage = AUTH_PAGES.has(effectivePath);
  if (!isDashboard && !isAuthPage) return null;

  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (isDashboard && !session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", `${effectivePath}${request.nextUrl.search}`);
    return NextResponse.redirect(url);
  }
  if (isAuthPage && session) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return null;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostname = stripPort(request.headers.get("host") ?? "");

  if (!hostname) {
    return tenantNotFoundResponse();
  }

  // The internal tenant route must never be hit directly (no tenant spoofing).
  const isDirectInternalAccess =
    pathname === INTERNAL_PREFIX || pathname.startsWith(`${INTERNAL_PREFIX}/`);

  // Marketing site (root domain). `/dashboard` and the auth pages are also available here.
  if (marketingHostnames.has(hostname)) {
    if (isDirectInternalAccess) {
      return tenantNotFoundResponse();
    }
    return (await authRedirect(request, pathname)) ?? NextResponse.next();
  }

  // Dashboard app: app.<root domain>
  if (hostname === appHostname) {
    if (isDirectInternalAccess) {
      return tenantNotFoundResponse();
    }
    const passThrough = isDashboardPath(pathname) || AUTH_PAGES.has(pathname);
    const effectivePath = passThrough ? pathname : `/dashboard${pathname === "/" ? "" : pathname}`;
    const redirect = await authRedirect(request, effectivePath);
    if (redirect) return redirect;
    return passThrough ? NextResponse.next() : rewriteTo(request, effectivePath);
  }

  // Tenant storefront: subdomain or custom domain.
  try {
    const tenant = await resolveTenant(hostname);

    // Unknown host, or a site that has never been published, is a clean 404.
    if (!tenant || !tenant.publishedVersionId) {
      return tenantNotFoundResponse();
    }

    const response = rewriteTo(
      request,
      `${INTERNAL_PREFIX}/${tenant.siteId}${pathname === "/" ? "" : pathname}`,
    );
    return response;
  } catch (err) {
    logger.error({ err, hostname }, "tenant resolution failed");
    return new NextResponse("Service temporarily unavailable", {
      status: 503,
      headers: { "Retry-After": "5" },
    });
  }
}

export const config = {
  // Skip Next internals, API routes and static files (anything with a file extension).
  matcher: ["/((?!api|_next/static|_next/image|_next/data|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)"],
};
