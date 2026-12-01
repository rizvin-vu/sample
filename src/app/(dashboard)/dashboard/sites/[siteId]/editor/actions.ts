"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { templates } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getPublishedHistory, type HistoryEntry } from "@/lib/dashboard-data";
import { logger } from "@/lib/logger";
import { getOwnedSite, templateAllowedForSite } from "@/lib/site-service";
import {
  VersionError,
  publishSiteVersion,
  rollbackSiteVersion,
  saveSiteDraft,
} from "@/lib/versions";
import {
  paletteConfigSchema,
  sectionsSchemaSchema,
  type PaletteConfig,
  type SectionsSchema,
} from "@/types/template";

type Failure = { ok: false; error: string };

const siteIdSchema = z.uuid();

const saveInput = z.object({
  siteId: siteIdSchema,
  templateId: z.uuid(),
  paletteConfig: paletteConfigSchema,
  sectionsSchema: sectionsSchemaSchema,
});

function failure(err: unknown, siteId: string, userId: string, fallback: string): Failure {
  if (err instanceof VersionError) return { ok: false, error: err.message };
  logger.error({ err, site_id: siteId, user_id: userId }, fallback);
  return { ok: false, error: fallback };
}

export async function saveDraftAction(
  input: z.input<typeof saveInput>,
): Promise<{ ok: true; versionNumber: number } | Failure> {
  const user = await requireUser();
  const parsed = saveInput.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid draft" };
  }
  const { siteId, templateId } = parsed.data;

  const [site, [template]] = await Promise.all([
    getOwnedSite(user.id, siteId),
    db.select({ category: templates.category }).from(templates).where(eq(templates.id, templateId)),
  ]);
  if (!site) return { ok: false, error: "Site not found" };
  if (!template) return { ok: false, error: "Template not found" };
  if (!templateAllowedForSite(site.siteType, template.category)) {
    return { ok: false, error: "Static sites can't use a storefront template" };
  }

  try {
    const draft = await saveSiteDraft({ ...parsed.data, actorId: user.id });
    return { ok: true, versionNumber: draft.versionNumber };
  } catch (err) {
    return failure(err, siteId, user.id, "Could not save the draft");
  }
}

export interface PublishActionResult {
  ok: true;
  liveVersionId: string;
  liveVersionNumber: number;
  draftVersionNumber: number;
  history: HistoryEntry[];
}

export async function publishAction(rawSiteId: string): Promise<PublishActionResult | Failure> {
  const user = await requireUser();
  const siteId = siteIdSchema.safeParse(rawSiteId);
  if (!siteId.success) return { ok: false, error: "Site not found" };

  try {
    const { published, nextDraft } = await publishSiteVersion({ siteId: siteId.data, actorId: user.id });
    return {
      ok: true,
      liveVersionId: published.id,
      liveVersionNumber: published.versionNumber,
      draftVersionNumber: nextDraft.versionNumber,
      history: await getPublishedHistory(user.id, siteId.data),
    };
  } catch (err) {
    return failure(err, siteId.data, user.id, "Could not publish the site");
  }
}

export interface RollbackActionResult extends PublishActionResult {
  draft: { templateId: string; paletteConfig: PaletteConfig; sectionsSchema: SectionsSchema };
  restoredFromVersionNumber: number;
}

export async function rollbackAction(input: {
  siteId: string;
  targetVersionId: string;
}): Promise<RollbackActionResult | Failure> {
  const user = await requireUser();
  const parsed = z.object({ siteId: siteIdSchema, targetVersionId: z.uuid() }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Version not found" };
  const { siteId, targetVersionId } = parsed.data;

  try {
    const { published, nextDraft } = await rollbackSiteVersion({ siteId, targetVersionId, actorId: user.id });
    const history = await getPublishedHistory(user.id, siteId);
    return {
      ok: true,
      liveVersionId: published.id,
      liveVersionNumber: published.versionNumber,
      draftVersionNumber: nextDraft.versionNumber,
      restoredFromVersionNumber: history.find((h) => h.id === targetVersionId)?.versionNumber ?? 0,
      history,
      draft: {
        templateId: nextDraft.templateId,
        paletteConfig: nextDraft.paletteConfig,
        sectionsSchema: nextDraft.sectionsSchema,
      },
    };
  } catch (err) {
    return failure(err, siteId, user.id, "Could not roll back");
  }
}
