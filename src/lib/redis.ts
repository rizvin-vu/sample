import { Redis } from "@upstash/redis";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { domains, sites, subscriptions } from "@/db/schema";
import { logger } from "./logger";

export const TENANT_CACHE_TTL_SECONDS = 3600;

export interface TenantInfo {
  siteId: string;
  publishedVersionId: string | null;
  planTier: "STATIC" | "ECOM_BASIC" | "ECOM_PLUS" | "ECOM_PRO";
}

export interface CacheStore {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
}

/** In-memory fallback used when Upstash is not configured (local dev). */
class MemoryCache implements CacheStore {
  private store = new Map<string, { value: unknown; expiresAt: number }>();

  async get<T>(key: string): Promise<T | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    this.store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
  }
}

class UpstashCache implements CacheStore {
  constructor(private redis: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    return (await this.redis.get<T>(key)) ?? null;
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    await this.redis.set(key, value, { ex: ttlSeconds });
  }

  async del(key: string): Promise<void> {
    await this.redis.del(key);
  }
}

function createCache(): CacheStore {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    return new UpstashCache(new Redis({ url, token }));
  }
  logger.warn("UPSTASH_REDIS_REST_URL/TOKEN missing; using in-memory tenant cache");
  return new MemoryCache();
}

const globalForCache = globalThis as unknown as { __tenantCache?: CacheStore };

export const cache: CacheStore = (globalForCache.__tenantCache ??= createCache());

const tenantKey = (hostname: string) => `tenant:host:${hostname}`;

async function safeCache<T>(op: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await op();
  } catch (err) {
    logger.error({ err }, "tenant cache operation failed");
    return fallback;
  }
}

/** hostname -> tenant, via cache then PostgreSQL `domains`. Returns null if unknown. */
export async function resolveTenant(hostname: string): Promise<TenantInfo | null> {
  const key = tenantKey(hostname);

  const cached = await safeCache(() => cache.get<TenantInfo>(key), null);
  if (cached) return cached;

  const [row] = await db
    .select({
      siteId: sites.id,
      publishedVersionId: sites.publishedVersionId,
      planTier: subscriptions.planTier,
      subStatus: subscriptions.status,
    })
    .from(domains)
    .innerJoin(sites, eq(sites.id, domains.siteId))
    .leftJoin(subscriptions, eq(subscriptions.userId, sites.ownerId))
    .where(eq(domains.hostname, hostname))
    .limit(1);

  // Unknown host or canceled subscription => inactive tenant (never cached).
  if (!row || row.subStatus === "CANCELED") return null;

  const tenant: TenantInfo = {
    siteId: row.siteId,
    publishedVersionId: row.publishedVersionId,
    planTier: row.planTier ?? "STATIC",
  };

  await safeCache(() => cache.set(key, tenant, TENANT_CACHE_TTL_SECONDS), undefined);
  return tenant;
}

export async function invalidateTenant(hostname: string): Promise<void> {
  await safeCache(() => cache.del(tenantKey(hostname)), undefined);
}
