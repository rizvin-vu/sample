"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { domains, sites, subscriptions } from "@/db/schema";
import { logAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { PLAN_TIERS, isDevPlanSwitcherEnabled } from "@/lib/plans";
import { invalidateTenant } from "@/lib/redis";
import {
  SiteError,
  createSite,
  createSiteSchema,
  isSubdomainAvailable,
  subdomainSchema,
  type CreateSiteInput,
} from "@/lib/site-service";

export type CreateSiteState =
  | { ok: false; error?: string; fieldErrors?: Partial<Record<keyof CreateSiteInput, string>> }
  | undefined;

export async function createSiteAction(input: CreateSiteInput): Promise<CreateSiteState> {
  const user = await requireUser();

  const parsed = createSiteSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof CreateSiteInput, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof CreateSiteInput | undefined;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, fieldErrors };
  }

  let siteId: string;
  try {
    ({ siteId } = await createSite(user.id, parsed.data));
  } catch (err) {
    if (err instanceof SiteError) {
      return err.code === "SUBDOMAIN_TAKEN"
        ? { ok: false, fieldErrors: { subdomain: err.message } }
        : { ok: false, error: err.message };
    }
    logger.error({ err, user_id: user.id }, "create site failed");
    return { ok: false, error: "Could not create the site. Please try again." };
  }

  redirect(`/dashboard/sites/${siteId}/editor`);
}

export async function checkSubdomainAction(
  raw: string,
): Promise<{ available: boolean; message: string }> {
  await requireUser();
  const parsed = subdomainSchema.safeParse(raw);
  if (!parsed.success) return { available: false, message: parsed.error.issues[0]?.message ?? "Invalid" };
  const available = await isSubdomainAvailable(parsed.data);
  return { available, message: available ? "Available" : "Already taken" };
}

const planSchema = z.enum(PLAN_TIERS);

/** Simulated billing for local testing (disabled in production unless explicitly enabled). */
export async function switchPlanAction(rawTier: string): Promise<{ ok: boolean; error?: string }> {
  const user = await requireUser();
  if (!isDevPlanSwitcherEnabled()) return { ok: false, error: "Plan switching is disabled" };

  const parsed = planSchema.safeParse(rawTier);
  if (!parsed.success) return { ok: false, error: "Unknown plan" };
  const planTier = parsed.data;

  const hostnames = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id))
      .for("update");

    const [subscription] = existing
      ? await tx
          .update(subscriptions)
          .set({ planTier, status: "ACTIVE" })
          .where(eq(subscriptions.id, existing.id))
          .returning()
      : await tx.insert(subscriptions).values({ userId: user.id, planTier, status: "ACTIVE" }).returning();

    await logAudit(
      {
        siteId: null,
        actorId: user.id,
        action: "SUBSCRIPTION.PLAN_CHANGED",
        entityType: "subscription",
        entityId: subscription.id,
        previousState: existing ? { planTier: existing.planTier, status: existing.status } : null,
        newState: { planTier, status: "ACTIVE", source: "dev_plan_switcher" },
      },
      tx,
    );

    const rows = await tx
      .select({ hostname: domains.hostname })
      .from(domains)
      .innerJoin(sites, eq(sites.id, domains.siteId))
      .where(eq(sites.ownerId, user.id));
    return rows.map((r) => r.hostname);
  });

  // Cached tenant entries carry `planTier`.
  await Promise.all(hostnames.map((h) => invalidateTenant(h)));
  logger.info({ user_id: user.id, plan_tier: planTier }, "plan switched (dev)");
  refresh();
  return { ok: true };
}
