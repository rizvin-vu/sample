import { SignJWT, jwtVerify } from "jose";
import { z } from "zod";

/**
 * Stateless session token (HS256 JWT). No `next/headers` / DB imports, so `src/proxy.ts`
 * can run the same verification for optimistic route protection.
 */

export const SESSION_COOKIE = "ss_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

const ISSUER = "simplysite";
const AUDIENCE = "simplysite:dashboard";

let cachedKey: Uint8Array | undefined;

function secretKey(): Uint8Array {
  if (cachedKey) return cachedKey;
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters");
  }
  cachedKey = new TextEncoder().encode(secret);
  return cachedKey;
}

export async function signSessionToken(userId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .setJti(crypto.randomUUID())
    .sign(secretKey());
}

const subjectSchema = z.uuid();

/** Returns the session's user id, or null for a missing, expired, forged or malformed token. */
export async function verifySessionToken(token: string | undefined): Promise<{ userId: string } | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ["HS256"],
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    const sub = subjectSchema.safeParse(payload.sub);
    return sub.success ? { userId: sub.data } : null;
  } catch {
    return null;
  }
}
