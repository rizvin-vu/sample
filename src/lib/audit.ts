import { db, type Database } from "@/db";
import { auditLogs } from "@/db/schema";

/** Either the root db or a transaction handle, so audit rows commit atomically with the change. */
export type DbExecutor = Database | Parameters<Parameters<Database["transaction"]>[0]>[0];

export type AuditAction =
  | "SITE.CREATED"
  | "SITE.DRAFT_CREATED"
  | "SITE.PUBLISHED"
  | "SITE.ROLLBACK"
  | "PRODUCT.CREATED"
  | "PRODUCT.UPDATED"
  | "PRODUCT.DELETED"
  | "ORDER.PAID"
  | "ORDER.STATUS_CHANGED"
  | "DOMAIN.ADDED"
  | "DOMAIN.REMOVED"
  | "USER.REGISTERED"
  | "SUBSCRIPTION.PLAN_CHANGED";

export type AuditEntityType =
  | "user"
  | "site"
  | "site_version"
  | "product"
  | "order"
  | "domain"
  | "subscription";

/** JSON-serializable snapshot. */
export type AuditSnapshot = Record<string, unknown>;

export interface AuditLogInput {
  siteId: string | null;
  actorId: string | null;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId: string;
  previousState?: AuditSnapshot | null;
  newState?: AuditSnapshot | null;
}

/**
 * Append an immutable audit row with before/after snapshots.
 * Pass a transaction as `executor` to make the log part of the same atomic unit as the change.
 * Returns the audit log id.
 */
export async function logAudit(
  input: AuditLogInput,
  executor: DbExecutor = db,
): Promise<number> {
  const [row] = await executor
    .insert(auditLogs)
    .values({
      siteId: input.siteId,
      actorId: input.actorId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      previousState: input.previousState ?? null,
      newState: input.newState ?? null,
    })
    .returning({ id: auditLogs.id });

  return row.id;
}
