import "server-only";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { domains, siteVersions, sites, subscriptions, templates } from "@/db/schema";
import { sectionsSchemaSchema } from "@/types/template";
import { logAudit } from "./audit";
import { logger } from "./logger";
import { getPalette, paletteToConfig } from "./palettes";
import { PLANS } from "./plans";
import { RESERVED_SUBDOMAINS, SUBDOMAIN_PATTERN, tenantHostname } from "./site-url";
import { withBusinessName } from "./template-merge";
import { invalidateSiteCache, publishDraftInTx } from "./versions";

export const subdomainSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(SUBDOMAIN_PATTERN, "3–40 characters: lowercase letters, numbers and hyphens (not at the ends)")
  .refine((v) => !v.includes("--"), "Consecutive hyphens are not allowed")
  .refine((v) => !RESERVED_SUBDOMAINS.has(v), "This subdomain is reserved");

export const createSiteSchema = z.object({
  name: z.string().trim().min(2, "Site name must be at least 2 characters").max(80),
  siteType: z.enum(["STATIC", "ECOMMERCE"]),
  subdomain: subdomainSchema,
  templateId: z.uuid("Pick a template"),
});
export type CreateSiteInput = z.input<typeof createSiteSchema>;

export type SiteErrorCode =
  | "NO_ACTIVE_PLAN"
  | "PLAN_UPGRADE_REQUIRED"
  | "TEMPLATE_NOT_FOUND"
  | "TEMPLATE_MISMATCH"
  | "SUBDOMAIN_TAKEN";

export class SiteError extends Error {
  constructor(
    public readonly code: SiteErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "SiteError";
  }
}

/** STATIC sites can't use storefront templates; ECOMMERCE sites can use any template. */
export function templateAllowedForSite(siteType: "STATIC" | "ECOMMERCE", category: "STATIC" | "ECOMMERCE") {
  return siteType === "ECOMMERCE" || category === "STATIC";
}

function isUniqueViolation(err: unknown, constraint: string): boolean {
  for (let e: unknown = err; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    const pg = e as { code?: string; constraint_name?: string };
    if (pg.code === "23505" && pg.constraint_name === constraint) return true;
  }
  return false;
}

export async function isSubdomainAvailable(subdomain: string): Promise<boolean> {
  const [row] = await db
    .select({ id: domains.id })
    .from(domains)
    .where(eq(domains.hostname, tenantHostname(subdomain)))
    .limit(1);
  return !row;
}

/**
 * Creates a site with its SUBDOMAIN domain and v1 (draft -> published) in one transaction,
 * so a site never exists without a live version or a hostname.
 */
export async function createSite(ownerId: string, rawInput: CreateSiteInput) {
  const input = createSiteSchema.parse(rawInput);
  const hostname = tenantHostname(input.subdomain);

  try {
    const result = await db.transaction(async (tx) => {
      const [subscription] = await tx
        .select({ planTier: subscriptions.planTier, status: subscriptions.status })
        .from(subscriptions)
        .where(eq(subscriptions.userId, ownerId));
      if (!subscription || subscription.status === "CANCELED") {
        throw new SiteError("NO_ACTIVE_PLAN", "You need an active plan to create a site");
      }
      if (input.siteType === "ECOMMERCE" && !PLANS[subscription.planTier].allowsEcommerce) {
        throw new SiteError(
          "PLAN_UPGRADE_REQUIRED",
          "Your Static plan doesn't include e-commerce. Upgrade to E-com Basic or higher.",
        );
      }

      const [template] = await tx.select().from(templates).where(eq(templates.id, input.templateId));
      if (!template) throw new SiteError("TEMPLATE_NOT_FOUND", "Template not found");
      if (!templateAllowedForSite(input.siteType, template.category)) {
        throw new SiteError("TEMPLATE_MISMATCH", "Static sites can't use a storefront template");
      }

      const [site] = await tx
        .insert(sites)
        .values({ ownerId, name: input.name, siteType: input.siteType })
        .returning();

      const [domain] = await tx
        .insert(domains)
        .values({ siteId: site.id, hostname, domainType: "SUBDOMAIN", sslStatus: "ACTIVE" })
        .returning();

      const sectionsSchema = sectionsSchemaSchema.parse(withBusinessName(template.defaultSchema, input.name));
      const [draft] = await tx
        .insert(siteVersions)
        .values({
          siteId: site.id,
          templateId: template.id,
          versionNumber: 1,
          paletteConfig: paletteToConfig(getPalette(template.defaultPaletteId)),
          sectionsSchema,
          isPublished: false,
          createdBy: ownerId,
        })
        .returning();

      await logAudit(
        {
          siteId: site.id,
          actorId: ownerId,
          action: "SITE.CREATED",
          entityType: "site",
          entityId: site.id,
          previousState: null,
          newState: {
            name: site.name,
            siteType: site.siteType,
            templateId: template.id,
            templateSlug: template.slug,
            draftVersionId: draft.id,
          },
        },
        tx,
      );
      await logAudit(
        {
          siteId: site.id,
          actorId: ownerId,
          action: "DOMAIN.ADDED",
          entityType: "domain",
          entityId: domain.id,
          previousState: null,
          newState: { hostname, domainType: domain.domainType },
        },
        tx,
      );

      const { published } = await publishDraftInTx(tx, { siteId: site.id, actorId: ownerId });
      return { siteId: site.id, hostname, versionNumber: published.versionNumber };
    });

    await invalidateSiteCache(result.siteId);
    logger.info({ site_id: result.siteId, user_id: ownerId, hostname }, "site created");
    return result;
  } catch (err) {
    if (isUniqueViolation(err, "domains_hostname_uidx")) {
      throw new SiteError("SUBDOMAIN_TAKEN", "That subdomain is already taken");
    }
    throw err;
  }
}

/** Ownership-scoped site lookup (tenant isolation): null when missing or not owned. */
export async function getOwnedSite(ownerId: string, siteId: string) {
  const [site] = await db
    .select()
    .from(sites)
    .where(and(eq(sites.id, siteId), eq(sites.ownerId, ownerId)))
    .limit(1);
  return site ?? null;
}
