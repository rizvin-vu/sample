import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  Activity,
  ArrowUpRight,
  CreditCard,
  FilePlus2,
  Globe,
  History,
  LayoutTemplate,
  PenSquare,
  Rocket,
  ShoppingBag,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { CreateSiteWizard } from "@/components/dashboard/CreateSiteWizard";
import { LocalTime } from "@/components/dashboard/LocalTime";
import { LogoutButton } from "@/components/dashboard/LogoutButton";
import { PlanSwitcher } from "@/components/dashboard/PlanSwitcher";
import { requireUser } from "@/lib/auth";
import {
  getRecentActivity,
  getUserSites,
  listTemplateSummaries,
  type ActivityEntry,
  type DashboardSite,
} from "@/lib/dashboard-data";
import { PLANS, isDevPlanSwitcherEnabled, type PlanTier } from "@/lib/plans";
import { siteUrl } from "@/lib/site-url";

export const metadata: Metadata = { title: "Dashboard · SimplySite" };

export default function DashboardPage() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-zinc-50 font-sans text-zinc-900">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}

async function DashboardContent() {
  const user = await requireUser();
  const [sites, activity, templates] = await Promise.all([
    getUserSites(user.id),
    getRecentActivity(user.id),
    listTemplateSummaries(),
  ]);

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-2 text-sm font-semibold tracking-tight">
            <span className="grid size-7 place-items-center rounded-lg bg-indigo-600 text-white">
              <Sparkles className="size-4" aria-hidden />
            </span>
            <span className="hidden sm:inline">SimplySite</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            {isDevPlanSwitcherEnabled() ? (
              <PlanSwitcher current={user.planTier} />
            ) : (
              <PlanBadge tier={user.planTier} />
            )}
            <span className="hidden max-w-40 truncate text-sm text-zinc-600 md:inline" title={user.email}>
              {user.fullName}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="sites-heading" className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 id="sites-heading" className="text-2xl font-semibold tracking-tight">
                Your sites
              </h1>
              <p className="mt-1 text-sm text-zinc-600">
                {sites.length === 0
                  ? "Launch your first site in under a minute."
                  : `${sites.length} site${sites.length === 1 ? "" : "s"} · ${PLANS[user.planTier].label} plan`}
              </p>
            </div>
            {sites.length > 0 ? <CreateSiteWizard templates={templates} planTier={user.planTier} /> : null}
          </div>

          {sites.length === 0 ? (
            <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
                <LayoutTemplate className="size-6" aria-hidden />
              </span>
              <h2 className="mt-4 text-base font-semibold">No sites yet</h2>
              <p className="mt-1 max-w-sm text-sm text-zinc-600">
                Pick one of 10 animated templates, choose a subdomain and go live instantly.
              </p>
              <div className="mt-5">
                <CreateSiteWizard templates={templates} planTier={user.planTier} variant="empty" />
              </div>
            </div>
          ) : (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {sites.map((site) => (
                <SiteCard key={site.id} site={site} />
              ))}
            </ul>
          )}
        </section>

        <aside aria-labelledby="activity-heading" className="min-w-0">
          <div className="rounded-2xl border border-zinc-200 bg-white">
            <h2
              id="activity-heading"
              className="flex items-center gap-2 border-b border-zinc-100 px-4 py-3 text-sm font-semibold"
            >
              <Activity className="size-4 text-zinc-500" aria-hidden />
              Audit activity
            </h2>
            {activity.length === 0 ? (
              <p className="px-4 py-6 text-sm text-zinc-500">Changes to your sites will appear here.</p>
            ) : (
              <ol className="divide-y divide-zinc-100">
                {activity.map((entry) => (
                  <ActivityItem key={entry.id} entry={entry} />
                ))}
              </ol>
            )}
          </div>
        </aside>
      </main>
    </>
  );
}

function PlanBadge({ tier }: { tier: PlanTier }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200">
      <CreditCard className="size-3.5" aria-hidden />
      {PLANS[tier].label}
    </span>
  );
}

function SiteCard({ site }: { site: DashboardSite }) {
  const isLive = site.liveVersionNumber !== null;
  const url = site.hostname ? siteUrl(site.hostname) : null;

  return (
    <li className="group flex flex-col rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-zinc-100 text-zinc-700">
            {site.siteType === "ECOMMERCE" ? (
              <ShoppingBag className="size-5" aria-hidden />
            ) : (
              <Globe className="size-5" aria-hidden />
            )}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold">{site.name}</h3>
            <p className="text-xs text-zinc-500">
              {site.siteType === "ECOMMERCE" ? "Online store" : "Website"}
              {site.templateName ? ` · ${site.templateName}` : ""}
            </p>
          </div>
        </div>
        <span
          className={
            isLive
              ? "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200"
              : "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-600 ring-1 ring-zinc-200"
          }
        >
          <span className={isLive ? "size-1.5 rounded-full bg-emerald-500" : "size-1.5 rounded-full bg-zinc-400"} />
          {isLive ? "Live" : "Unpublished"}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg bg-zinc-50 px-2.5 py-2">
          <dt className="text-zinc-500">Active version</dt>
          <dd className="mt-0.5 font-semibold text-zinc-900">
            {isLive ? `v${site.liveVersionNumber}` : "—"}
          </dd>
        </div>
        <div className="rounded-lg bg-zinc-50 px-2.5 py-2">
          <dt className="text-zinc-500">Published</dt>
          <dd className="mt-0.5 font-semibold text-zinc-900">
            {site.publishedAt ? <LocalTime iso={site.publishedAt} relative /> : "Never"}
          </dd>
        </div>
      </dl>

      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex min-w-0 items-center gap-1 truncate text-xs font-medium text-indigo-600 hover:text-indigo-500"
        >
          <span className="truncate">{site.hostname}</span>
          <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
        </a>
      ) : null}

      <div className="mt-4 flex items-center gap-2 border-t border-zinc-100 pt-4">
        <Link
          href={`/dashboard/sites/${site.id}/editor`}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          <PenSquare className="size-4" aria-hidden />
          Open Studio
        </Link>
        {url && isLive ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
            aria-label={`View ${site.name} live`}
          >
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
        ) : null}
      </div>
    </li>
  );
}

const ACTIVITY_ICONS: Record<string, typeof Activity> = {
  "SITE.CREATED": FilePlus2,
  "SITE.PUBLISHED": Rocket,
  "SITE.ROLLBACK": History,
  "SITE.DRAFT_CREATED": PenSquare,
  "DOMAIN.ADDED": Globe,
  "USER.REGISTERED": UserPlus,
  "SUBSCRIPTION.PLAN_CHANGED": CreditCard,
};

function planLabel(value: unknown): string {
  return typeof value === "string" && value in PLANS ? PLANS[value as PlanTier].label : String(value ?? "?");
}

function describeActivity(entry: ActivityEntry): string {
  const site = entry.siteName ? `“${entry.siteName}”` : "a site";
  const next = entry.newState ?? {};
  const prev = entry.previousState ?? {};
  switch (entry.action) {
    case "SITE.CREATED":
      return `Created ${site}`;
    case "SITE.PUBLISHED":
      return `Published v${String(next.versionNumber ?? "?")} of ${site}`;
    case "SITE.ROLLBACK":
      return `Rolled back ${site} to v${String(next.restoredFromVersionNumber ?? "?")} (live as v${String(next.versionNumber ?? "?")})`;
    case "SITE.DRAFT_CREATED":
      return `Started a new draft of ${site}`;
    case "DOMAIN.ADDED":
      return `Connected ${String(next.hostname ?? "a domain")}`;
    case "USER.REGISTERED":
      return `Account created on ${planLabel(next.planTier)}`;
    case "SUBSCRIPTION.PLAN_CHANGED":
      return `Plan changed from ${planLabel(prev.planTier)} to ${planLabel(next.planTier)}`;
    default:
      return entry.action;
  }
}

function ActivityItem({ entry }: { entry: ActivityEntry }) {
  const Icon = ACTIVITY_ICONS[entry.action] ?? Activity;
  return (
    <li className="flex gap-3 px-4 py-3">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-600">
        <Icon className="size-3.5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-sm leading-snug text-zinc-800">{describeActivity(entry)}</p>
        <LocalTime iso={entry.createdAt} relative className="text-xs text-zinc-500" />
      </div>
    </li>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard" className="animate-pulse">
      <div className="h-14 border-b border-zinc-200 bg-white" />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <div className="h-7 w-40 rounded-md bg-zinc-200" />
          <div className="mt-2 h-4 w-56 rounded-md bg-zinc-200" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-56 rounded-2xl border border-zinc-200 bg-white" />
            ))}
          </div>
        </div>
        <div className="h-80 rounded-2xl border border-zinc-200 bg-white" />
      </div>
    </div>
  );
}
