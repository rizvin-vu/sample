import { and, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { siteVersions, sites, templates } from "@/db/schema";
import type { AnimationPreset, PaletteConfig, SectionsSchema } from "@/types/template";

export interface PublishedSite {
  siteId: string;
  name: string;
  siteType: "STATIC" | "ECOMMERCE";
  versionId: string;
  versionNumber: number;
  templateAnimationPreset: AnimationPreset;
  paletteConfig: PaletteConfig;
  sectionsSchema: SectionsSchema;
}

/**
 * Public read of the currently published version of a site (scoped by siteId).
 * Cached under the `site-${siteId}` tag, which publish/rollback invalidate.
 */
export async function getPublishedSite(siteId: string): Promise<PublishedSite | null> {
  "use cache";
  cacheTag(`site-${siteId}`);
  cacheLife("hours");

  const [row] = await db
    .select({
      siteId: sites.id,
      name: sites.name,
      siteType: sites.siteType,
      versionId: siteVersions.id,
      versionNumber: siteVersions.versionNumber,
      templateAnimationPreset: templates.animationPreset,
      paletteConfig: siteVersions.paletteConfig,
      sectionsSchema: siteVersions.sectionsSchema,
    })
    .from(sites)
    .innerJoin(
      siteVersions,
      and(eq(siteVersions.id, sites.publishedVersionId), eq(siteVersions.siteId, sites.id)),
    )
    .innerJoin(templates, eq(templates.id, siteVersions.templateId))
    .where(and(eq(sites.id, siteId), eq(siteVersions.isPublished, true)))
    .limit(1);

  return row ?? null;
}

export async function getTemplateBySlug(slug: string) {
  "use cache";
  cacheTag("templates", `template-${slug}`);
  cacheLife("hours");

  const [row] = await db.select().from(templates).where(eq(templates.slug, slug)).limit(1);
  return row ?? null;
}
