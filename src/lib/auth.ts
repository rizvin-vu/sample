import "server-only";
import { randomBytes, scrypt as scryptCallback, timingSafeEqual, type ScryptOptions } from "node:crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { subscriptions, users } from "@/db/schema";
import type { PlanTier } from "./plans";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, signSessionToken, verifySessionToken } from "./session-token";

/* -------------------------------------------------------------------------- */
/*                         Password hashing (scrypt)                          */
/* -------------------------------------------------------------------------- */

const SCRYPT_N = 2 ** 15;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;
const SALT_BYTES = 16;
/** Upper bound on stored cost parameters, so a tampered hash can't be used to exhaust memory/CPU. */
const MAX_N = 2 ** 17;

function deriveKey(password: string, salt: Buffer, n: number, r: number, p: number): Promise<Buffer> {
  const options: ScryptOptions = { N: n, r, p, maxmem: 256 * n * r };
  return new Promise((resolve, reject) => {
    scryptCallback(password.normalize("NFKC"), salt, KEY_LENGTH, options, (err, key) =>
      err ? reject(err) : resolve(key),
    );
  });
}

/** Format: `scrypt$N$r$p$<salt base64url>$<hash base64url>`. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES);
  const key = await deriveKey(password, salt, SCRYPT_N, SCRYPT_R, SCRYPT_P);
  return ["scrypt", SCRYPT_N, SCRYPT_R, SCRYPT_P, salt.toString("base64url"), key.toString("base64url")].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, nRaw, rRaw, pRaw, saltRaw, hashRaw] = stored.split("$");
  const n = Number(nRaw);
  const r = Number(rRaw);
  const p = Number(pRaw);
  if (algo !== "scrypt" || !saltRaw || !hashRaw) return false;
  if (!Number.isInteger(n) || n < 2 || n > MAX_N || (n & (n - 1)) !== 0) return false;
  if (!Number.isInteger(r) || r < 1 || r > 32 || !Number.isInteger(p) || p < 1 || p > 4) return false;

  const expected = Buffer.from(hashRaw, "base64url");
  if (expected.length !== KEY_LENGTH) return false;
  const actual = await deriveKey(password, Buffer.from(saltRaw, "base64url"), n, r, p);
  return timingSafeEqual(actual, expected);
}

let dummyHash: Promise<string> | undefined;

/** Burns the same scrypt cost for unknown emails so response time doesn't reveal which accounts exist. */
export async function verifyAgainstDummyHash(password: string): Promise<void> {
  dummyHash ??= hashPassword(randomBytes(16).toString("hex"));
  await verifyPassword(password, await dummyHash);
}

/* -------------------------------------------------------------------------- */
/*                         Session cookie (signed JWT)                        */
/* -------------------------------------------------------------------------- */

export async function createSession(userId: string): Promise<void> {
  const token = await signSessionToken(userId);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/* -------------------------------------------------------------------------- */
/*                       Data access layer: current user                      */
/* -------------------------------------------------------------------------- */

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  planTier: PlanTier;
  subscriptionStatus: "ACTIVE" | "PAST_DUE" | "CANCELED" | null;
}

/**
 * Verifies the session cookie and loads the user (deduplicated per request).
 * The DB lookup means deleted users lose access even while their JWT is still unexpired.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);
  if (!session) return null;

  const [row] = await db
    .select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      planTier: subscriptions.planTier,
      subscriptionStatus: subscriptions.status,
    })
    .from(users)
    .leftJoin(subscriptions, eq(subscriptions.userId, users.id))
    .where(eq(users.id, session.userId))
    .limit(1);

  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    fullName: row.fullName,
    planTier: row.planTier && row.subscriptionStatus !== "CANCELED" ? row.planTier : "STATIC",
    subscriptionStatus: row.subscriptionStatus,
  };
});

/** For pages and Server Actions: the authenticated user, or a redirect to /login. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Only same-app dashboard paths are accepted as post-login destinations (no open redirects). */
export function safeNextPath(raw: unknown): string {
  if (typeof raw !== "string") return "/dashboard";
  return /^\/dashboard(?:[/?#][^\\]*)?$/.test(raw) && !raw.startsWith("//") ? raw : "/dashboard";
}
