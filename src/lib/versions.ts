import { and, desc, eq, max } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { domains, siteVersions, sites, type SiteVersion } from "@/db/schema";
import { paletteConfigSchema, sectionsSchemaSchema } from "@/types/template";
import { logAudit, type DbExecutor } from "./audit";
import { logger } from "./logger";
import { invalidateTenant } from "./redis";

/* -------------------------------------------------------------------------- */
/*                                  Validation                                */
/* -------------------------------------------------------------------------- */

const uuid = z.uuid();

const saveDraftInput = z.object({
  siteId: uuid,
  actorId: uuid,
  /** Required only when the site has no draft yet (creates the first/next draft). */
  templateId: uuid.optional(),
  paletteConfig: paletteConfigSchema,
  sectionsSchema: sectionsSchemaSchema,
});

const publishInput = z.object({ siteId: uuid, actorId: uuid });
const rollbackInput = z.object({ siteId: uuid, targetVersionId: uuid, actorId: uuid });

export type SaveSiteDraftInput = z.input<typeof saveDraftInput>;
export type PublishSiteVersionInput = z.input<typeof publishInput>;
export type RollbackSiteVersionInput = z.input<typeof rollbackInput>;

/* -------------------------------------------------------------------------- */
/*                                   Errors                                   */
/* -------------------------------------------------------------------------- */

export type VersionErrorCode =
  | "SITE_NOT_FOUND"
  | "NO_DRAFT"
  | "TEMPLATE_REQUIRED"
  | "VERSION_NOT_FOUND"
  | "VERSION_NOT_PUBLISHED";

export class VersionError extends Error {
  constructor(
    public readonly code: VersionErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "VersionError";
  }
}

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

type Tx = DbExecutor;

/**
 * Tenant isolation + serialization: loads the site only if `actorId` owns it and takes a row lock,
 * so concurrent save/publish/rollback on the same site run one at a time.
 */
async function lockOwnedSite(tx: Tx, siteId: string, actorId: string) {
  const [site] = await tx
    .select()
    .from(sites)
    .where(and(eq(sites.id, siteId), eq(sites.ownerId, actorId)))
    .for("update");

  // Same error for "missing" and "not yours" so site existence never leaks.
  if (!site) throw new VersionError("SITE_NOT_FOUND", "Site not found");
  return site;
}

async function findDraft(tx: Tx, siteId: string): Promise<SiteVersion | undefined> {
  const [draft] = await tx
    .select()
    .from(siteVersions)
    .where(and(eq(siteVersions.siteId, siteId), eq(siteVersions.isPublished, false)))
    .orderBy(desc(siteVersions.versionNumber))
    .limit(1);
  return draft;
}

async function maxVersionNumber(tx: Tx, siteId: string): Promise<number> {
  const [row] = await tx
    .select({ value: max(siteVersions.versionNumber) })
    .from(siteVersions)
    .where(eq(siteVersions.siteId, siteId));
  return row?.value ?? 0;
}

const versionSnapshot = (v: Pick<SiteVersion, "id" | "versionNumber" | "templateId">) => ({
  versionId: v.id,
  versionNumber: v.versionNumber,
  templateId: v.templateId,
});

/**
 * Invalidates everything that may serve stale published content for a site:
 * the Next.js data cache tag and the hostname -> tenant cache of each of its domains.
 * Runs after the transaction commits.
 */
export async function invalidateSiteCache(siteId: string): Promise<void> {
  try {
    // `expire: 0` => no stale content is served after a publish/rollback.
    revalidateTag(`site-${siteId}`, { expire: 0 });
  } catch (err) {
    // Throws outside a Next.js request scope (e.g. seed scripts); the tenant cache is still cleared.
    logger.warn({ err, site_id: siteId }, "revalidateTag unavailable outside request scope");
  }

  const siteDomains = await db
    .select({ hostname: domains.hostname })
    .from(domains)
    .where(eq(domains.siteId, siteId));

  await Promise.all(siteDomains.map((d) => invalidateTenant(d.hostname)));
}

/* -------------------------------------------------------------------------- */
/*                                  Public API                                */
/* -------------------------------------------------------------------------- */

/**
 * Updates the site's single unpublished draft in place (published rows are never touched).
 * If no draft exists yet, creates the next one (requires `templateId`).
 * Intentionally not audit-logged: it runs on every autosave.
 */
export async function saveSiteDraft(rawInput: SaveSiteDraftInput): Promise<SiteVersion> {
  const input = saveDraftInput.parse(rawInput);

  return db.transaction(async (tx) => {
    await lockOwnedSite(tx, input.siteId, input.actorId);
    const draft = await findDraft(tx, input.siteId);

    if (draft) {
      const [updated] = await tx
        .update(siteVersions)
        .set({
          templateId: input.templateId ?? draft.templateId,
          paletteConfig: input.paletteConfig,
          sectionsSchema: input.sectionsSchema,
        })
        .where(
          and(
            eq(siteVersions.id, draft.id),
            eq(siteVersions.siteId, input.siteId),
            eq(siteVersions.isPublished, false),
          ),
        )
        .returning();
      return updated;
    }

    if (!input.templateId) {
      throw new VersionError("TEMPLATE_REQUIRED", "templateId is required to create a draft");
    }

    const [created] = await tx
      .insert(siteVersions)
      .values({
        siteId: input.siteId,
        templateId: input.templateId,
        versionNumber: (await maxVersionNumber(tx, input.siteId)) + 1,
        paletteConfig: input.paletteConfig,
        sectionsSchema: input.sectionsSchema,
        isPublished: false,
        createdBy: input.actorId,
      })
      .returning();

    await logAudit(
      {
        siteId: input.siteId,
        actorId: input.actorId,
        action: "SITE.DRAFT_CREATED",
        entityType: "site_version",
        entityId: created.id,
        previousState: null,
        newState: versionSnapshot(created),
      },
      tx,
    );
    return created;
  });
}

export interface PublishResult {
  published: SiteVersion;
  nextDraft: SiteVersion;
}

/**
 * Publishes the current draft: freezes it (`isPublished = true`), points `sites.publishedVersionId`
 * at it, opens the next draft (`versionNumber + 1`, copied from the published content), writes an
 * audit log in the same transaction, then invalidates caches.
 */
export async function publishSiteVersion(rawInput: PublishSiteVersionInput): Promise<PublishResult> {
  const input = publishInput.parse(rawInput);

  const result = await db.transaction((tx) => publishDraftInTx(tx, input));

  await invalidateSiteCache(input.siteId);
  logger.info(
    { site_id: input.siteId, user_id: input.actorId, version: result.published.versionNumber },
    "site published",
  );
  return result;
}

/**
 * The publish step on a caller-owned transaction (e.g. site creation publishes v1 atomically).
 * The caller must run `invalidateSiteCache(siteId)` after commit.
 */
export async function publishDraftInTx(
  tx: Tx,
  rawInput: PublishSiteVersionInput,
): Promise<PublishResult> {
  const input = publishInput.parse(rawInput);
  const site = await lockOwnedSite(tx, input.siteId, input.actorId);
  const draft = await findDraft(tx, input.siteId);
  if (!draft) throw new VersionError("NO_DRAFT", "There is no draft to publish");

  const previouslyPublished = site.publishedVersionId
    ? (
        await tx
          .select()
          .from(siteVersions)
          .where(
            and(eq(siteVersions.id, site.publishedVersionId), eq(siteVersions.siteId, site.id)),
          )
      )[0]
    : undefined;

  const [published] = await tx
    .update(siteVersions)
    .set({ isPublished: true })
    .where(
      and(
        eq(siteVersions.id, draft.id),
        eq(siteVersions.siteId, input.siteId),
        eq(siteVersions.isPublished, false),
      ),
    )
    .returning();

  await tx
    .update(sites)
    .set({ publishedVersionId: published.id })
    .where(and(eq(sites.id, input.siteId), eq(sites.ownerId, input.actorId)));

  const [nextDraft] = await tx
    .insert(siteVersions)
    .values({
      siteId: input.siteId,
      templateId: published.templateId,
      versionNumber: published.versionNumber + 1,
      paletteConfig: published.paletteConfig,
      sectionsSchema: published.sectionsSchema,
      isPublished: false,
      createdBy: input.actorId,
    })
    .returning();

  await logAudit(
    {
      siteId: input.siteId,
      actorId: input.actorId,
      action: "SITE.PUBLISHED",
      entityType: "site",
      entityId: input.siteId,
      previousState: {
        publishedVersionId: site.publishedVersionId,
        versionNumber: previouslyPublished?.versionNumber ?? null,
      },
      newState: {
        publishedVersionId: published.id,
        versionNumber: published.versionNumber,
        nextDraftVersionId: nextDraft.id,
        nextDraftVersionNumber: nextDraft.versionNumber,
      },
    },
    tx,
  );

  return { published, nextDraft };
}

/**
 * Restores a historical published version as a brand-new published release (history is never
 * rewritten). The working draft is reset to the restored content so the editor reflects it; the
 * discarded draft is preserved in the audit log.
 */
export async function rollbackSiteVersion(
  rawInput: RollbackSiteVersionInput,
): Promise<PublishResult> {
  const input = rollbackInput.parse(rawInput);

  const result = await db.transaction(async (tx) => {
    const site = await lockOwnedSite(tx, input.siteId, input.actorId);

    // Scoped by siteId: a version id from another tenant simply isn't found.
    const [target] = await tx
      .select()
      .from(siteVersions)
      .where(and(eq(siteVersions.id, input.targetVersionId), eq(siteVersions.siteId, input.siteId)));
    if (!target) throw new VersionError("VERSION_NOT_FOUND", "Version not found");
    if (!target.isPublished) {
      throw new VersionError("VERSION_NOT_PUBLISHED", "Only published versions can be restored");
    }

    const previouslyPublished = site.publishedVersionId
      ? (
          await tx
            .select()
            .from(siteVersions)
            .where(
              and(eq(siteVersions.id, site.publishedVersionId), eq(siteVersions.siteId, site.id)),
            )
        )[0]
      : undefined;

    const draft = await findDraft(tx, input.siteId);
    const highest = await maxVersionNumber(tx, input.siteId);

    // The release takes the draft's number; the draft moves up by one (drafts are always newest).
    const releaseNumber = draft ? draft.versionNumber : highest + 1;
    const draftNumber = releaseNumber + 1;

    let nextDraft: SiteVersion;
    if (draft) {
      [nextDraft] = await tx
        .update(siteVersions)
        .set({
          versionNumber: draftNumber,
          templateId: target.templateId,
          paletteConfig: target.paletteConfig,
          sectionsSchema: target.sectionsSchema,
        })
        .where(
          and(
            eq(siteVersions.id, draft.id),
            eq(siteVersions.siteId, input.siteId),
            eq(siteVersions.isPublished, false),
          ),
        )
        .returning();
    } else {
      [nextDraft] = await tx
        .insert(siteVersions)
        .values({
          siteId: input.siteId,
          templateId: target.templateId,
          versionNumber: draftNumber,
          paletteConfig: target.paletteConfig,
          sectionsSchema: target.sectionsSchema,
          isPublished: false,
          createdBy: input.actorId,
        })
        .returning();
    }

    const [published] = await tx
      .insert(siteVersions)
      .values({
        siteId: input.siteId,
        templateId: target.templateId,
        versionNumber: releaseNumber,
        paletteConfig: target.paletteConfig,
        sectionsSchema: target.sectionsSchema,
        isPublished: true,
        createdBy: input.actorId,
      })
      .returning();

    await tx
      .update(sites)
      .set({ publishedVersionId: published.id })
      .where(and(eq(sites.id, input.siteId), eq(sites.ownerId, input.actorId)));

    await logAudit(
      {
        siteId: input.siteId,
        actorId: input.actorId,
        action: "SITE.ROLLBACK",
        entityType: "site",
        entityId: input.siteId,
        previousState: {
          publishedVersionId: site.publishedVersionId,
          versionNumber: previouslyPublished?.versionNumber ?? null,
          discardedDraft: draft
            ? {
                ...versionSnapshot(draft),
                paletteConfig: draft.paletteConfig,
                sectionsSchema: draft.sectionsSchema,
              }
            : null,
        },
        newState: {
          publishedVersionId: published.id,
          versionNumber: published.versionNumber,
          restoredFromVersionId: target.id,
          restoredFromVersionNumber: target.versionNumber,
          nextDraftVersionId: nextDraft.id,
          nextDraftVersionNumber: nextDraft.versionNumber,
        },
      },
      tx,
    );

    return { published, nextDraft };
  });

  await invalidateSiteCache(input.siteId);
  logger.info(
    { site_id: input.siteId, user_id: input.actorId, version: result.published.versionNumber },
    "site rolled back",
  );
  return result;
}
