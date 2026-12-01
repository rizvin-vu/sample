/** Client-safe hostname helpers derived from NEXT_PUBLIC_ROOT_DOMAIN (e.g. `localhost:3000`). */

const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000").toLowerCase();

export const rootHostname = ROOT_DOMAIN.replace(/:\d+$/, "");
const rootPort = ROOT_DOMAIN.match(/:(\d+)$/)?.[1];
const isLocal = rootHostname === "localhost" || rootHostname.endsWith(".localhost");

/** Subdomain slug -> stored tenant hostname (never includes a port). */
export function tenantHostname(subdomain: string): string {
  return `${subdomain}.${rootHostname}`;
}

/** Public URL for a stored hostname; subdomains of the root domain inherit its dev port. */
export function siteUrl(hostname: string): string {
  const protocol = isLocal ? "http" : "https";
  const port = rootPort && hostname.endsWith(`.${rootHostname}`) ? `:${rootPort}` : "";
  return `${protocol}://${hostname}${port}`;
}

export const RESERVED_SUBDOMAINS = new Set([
  "app",
  "www",
  "api",
  "admin",
  "dashboard",
  "studio",
  "mail",
  "smtp",
  "static",
  "assets",
  "cdn",
  "help",
  "support",
  "status",
  "blog",
  "docs",
  "login",
  "register",
  "billing",
]);

export const SUBDOMAIN_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;
