import "server-only";
import { and, asc, desc, eq, inArray, isNull, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { auditLogs, domains, siteVersions, sites, templates } from "@/db/schema";
import type { AnimationPreset, PaletteConfig, SectionsSchema } from "@/types/template";

/**
 * Dashboard + Studio reads. Every function takes the authenticated user's id and scopes by
 * `sites.owner_id`, so a site id from another tenant simply returns nothing.
 */

export interface TemplateSummary {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: "STATIC" | "ECOMMERCE";
  animationPreset: AnimationPreset;
  defaultPaletteId: string;
  previewImage: string | null;
}

export interface TemplateWithSchema extends TemplateSummary {
  defaultSchema: SectionsSchema;
}

/** Public catalog data, shared by all users. */
export async function listTemplates(): Promise<TemplateWithSchema[]> {
  "use cache";
  cacheTag("templates");
  cacheLife("hours");

  return db
    .select({
      id: templates.id,
      slug: templates.slug,
      name: templates.name,
      description: templates.description,
      category: templates.category,
      animationPreset: templates.animationPreset,
      defaultPaletteId: templates.defaultPaletteId,
      previewImage: templates.previewImage,
      defaultSchema: templates.defaultSchema,
    })
    .from(templates)
    .orderBy(desc(templates.category), asc(templates.name));
}

export async function listTemplateSummaries(): Promise<TemplateSummary[]> {
  // Strip the heavy schema before it reaches the client.
  return (await listTemplates()).map((t) => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
    description: t.description,
    category: t.category,
    animationPreset: t.animationPreset,
    defaultPaletteId: t.defaultPaletteId,
    previewImage: t.previewImage,
  }));
}

export interface DashboardSite {
  id: string;
  name: string;
  siteType: "STATIC" | "ECOMMERCE";
  createdAt: string;
  hostname: string | null;
  liveVersionNumber: number | null;
  publishedAt: string | null;
  draftVersionNumber: number | null;
  templateName: string | null;
}

export async function getUserSites(userId: string): Promise<DashboardSite[]> {
  const live = alias(siteVersions, "live_version");

  const rows = await db
    .select({
      id: sites.id,
      name: sites.name,
      siteType: sites.siteType,
      createdAt: sites.createdAt,
      liveVersionNumber: live.versionNumber,
      publishedAt: live.createdAt,
      templateName: templates.name,
    })
    .from(sites)
    .leftJoin(live, and(eq(live.id, sites.publishedVersionId), eq(live.siteId, sites.id)))
    .leftJoin(templates, eq(templates.id, live.templateId))
    .where(eq(sites.ownerId, userId))
    .orderBy(desc(sites.createdAt));

  if (rows.length === 0) return [];
  const siteIds = rows.map((r) => r.id);

  const [domainRows, draftRows] = await Promise.all([
    db
      .select({ siteId: domains.siteId, hostname: domains.hostname, domainType: domains.domainType })
      .from(domains)
      .where(inArray(domains.siteId, siteIds)),
    db
      .select({ siteId: siteVersions.siteId, versionNumber: siteVersions.versionNumber })
      .from(siteVersions)
      .where(and(inArray(siteVersions.siteId, siteIds), eq(siteVersions.isPublished, false))),
  ]);

  return rows.map((r) => {
    const siteDomains = domainRows.filter((d) => d.siteId === r.id);
    const primary = siteDomains.find((d) => d.domainType === "CUSTOM") ?? siteDomains[0];
    const draft = draftRows
      .filter((d) => d.siteId === r.id)
      .reduce<number | null>((maxV, d) => Math.max(maxV ?? 0, d.versionNumber), null);
    return {
      id: r.id,
      name: r.name,
      siteType: r.siteType,
      createdAt: r.createdAt.toISOString(),
      hostname: primary?.hostname ?? null,
      liveVersionNumber: r.liveVersionNumber,
      publishedAt: r.publishedAt?.toISOString() ?? null,
      draftVersionNumber: draft,
      templateName: r.templateName,
    };
  });
}

export interface ActivityEntry {
  id: number;
  action: string;
  siteName: string | null;
  createdAt: string;
  newState: Record<string, unknown> | null;
  previousState: Record<string, unknown> | null;
}

export async function getRecentActivity(userId: string, limit = 15): Promise<ActivityEntry[]> {
  const ownedSiteIds = db.select({ id: sites.id }).from(sites).where(eq(sites.ownerId, userId));

  const rows = await db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      siteName: sites.name,
      createdAt: auditLogs.createdAt,
      newState: auditLogs.newState,
      previousState: auditLogs.previousState,
    })
    .from(auditLogs)
    .leftJoin(sites, eq(sites.id, auditLogs.siteId))
    .where(
      or(
        inArray(auditLogs.siteId, ownedSiteIds),
        and(isNull(auditLogs.siteId), eq(auditLogs.actorId, userId)),
      ),
    )
    .orderBy(desc(auditLogs.createdAt), desc(auditLogs.id))
    .limit(limit);

  return rows.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    newState: (r.newState as Record<string, unknown> | null) ?? null,
    previousState: (r.previousState as Record<string, unknown> | null) ?? null,
  }));
}

export interface HistoryEntry {
  id: string;
  versionNumber: number;
  createdAt: string;
  templateId: string;
}

export async function getPublishedHistory(userId: string, siteId: string): Promise<HistoryEntry[]> {
  const rows = await db
    .select({
      id: siteVersions.id,
      versionNumber: siteVersions.versionNumber,
      createdAt: siteVersions.createdAt,
      templateId: siteVersions.templateId,
    })
    .from(siteVersions)
    .innerJoin(sites, eq(sites.id, siteVersions.siteId))
    .where(
      and(
        eq(siteVersions.siteId, siteId),
        eq(sites.ownerId, userId),
        eq(siteVersions.isPublished, true),
      ),
    )
    .orderBy(desc(siteVersions.versionNumber));

  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}

export interface EditorData {
  site: {
    id: string;
    name: string;
    siteType: "STATIC" | "ECOMMERCE";
    publishedVersionId: string | null;
  };
  hostname: string | null;
  draft: {
    versionNumber: number | null;
    templateId: string;
    paletteConfig: PaletteConfig;
    sectionsSchema: SectionsSchema;
  };
  history: HistoryEntry[];
}

export async function getEditorData(userId: string, siteId: string): Promise<EditorData | null> {
  const [site] = await db
    .select({
      id: sites.id,
      name: sites.name,
      siteType: sites.siteType,
      publishedVersionId: sites.publishedVersionId,
    })
    .from(sites)
    .where(and(eq(sites.id, siteId), eq(sites.ownerId, userId)))
    .limit(1);
  if (!site) return null;

  const [draftRow, history, domainRows] = await Promise.all([
    db
      .select()
      .from(siteVersions)
      .where(and(eq(siteVersions.siteId, site.id), eq(siteVersions.isPublished, false)))
      .orderBy(desc(siteVersions.versionNumber))
      .limit(1)
      .then((r) => r[0]),
    getPublishedHistory(userId, site.id),
    db
      .select({ hostname: domains.hostname, domainType: domains.domainType })
      .from(domains)
      .where(eq(domains.siteId, site.id)),
  ]);

  // No draft (should not happen after create/publish): start from the live version;
  // the first autosave creates the draft row.
  let source = draftRow;
  if (!source && site.publishedVersionId) {
    [source] = await db
      .select()
      .from(siteVersions)
      .where(and(eq(siteVersions.id, site.publishedVersionId), eq(siteVersions.siteId, site.id)))
      .limit(1);
  }
  if (!source) return null;

  const primary = domainRows.find((d) => d.domainType === "CUSTOM") ?? domainRows[0];
  return {
    site,
    hostname: primary?.hostname ?? null,
    draft: {
      versionNumber: draftRow?.versionNumber ?? null,
      templateId: source.templateId,
      paletteConfig: source.paletteConfig,
      sectionsSchema: source.sectionsSchema,
    },
    history,
  };
}
