"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { subscriptions, users } from "@/db/schema";
import { logAudit } from "@/lib/audit";
import {
  createSession,
  deleteSession,
  hashPassword,
  safeNextPath,
  verifyAgainstDummyHash,
  verifyPassword,
} from "@/lib/auth";
import { logger } from "@/lib/logger";
import { DEFAULT_PLAN_TIER } from "@/lib/plans";
import { consumeRateLimit, resetRateLimit } from "@/lib/rate-limit";

export interface AuthFormState {
  error?: string;
  fieldErrors?: Partial<Record<"fullName" | "email" | "password", string>>;
  values?: { fullName?: string; email?: string };
}

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(320)
  .pipe(z.email("Enter a valid email address"));

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your name").max(255),
  email: emailSchema,
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(128, "Use at most 128 characters"),
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password").max(128),
});

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

function fieldErrorsOf(error: z.ZodError): AuthFormState["fieldErrors"] {
  const { fieldErrors } = z.flattenError(error);
  const out: AuthFormState["fieldErrors"] = {};
  for (const [key, messages] of Object.entries(fieldErrors) as [string, string[] | undefined][]) {
    if (messages?.[0]) out[key as keyof NonNullable<AuthFormState["fieldErrors"]>] = messages[0];
  }
  return out;
}

function isEmailTaken(err: unknown): boolean {
  for (let e: unknown = err; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    const pg = e as { code?: string; constraint_name?: string };
    if (pg.code === "23505" && pg.constraint_name === "users_email_uidx") return true;
  }
  return false;
}

export async function registerAction(_prev: AuthFormState | undefined, formData: FormData): Promise<AuthFormState> {
  const raw = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const values = { fullName: raw.fullName, email: raw.email };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error), values };

  const limit = consumeRateLimit(`register:${await clientIp()}`, 10, 60 * 60 * 1000);
  if (!limit.allowed) {
    return { error: `Too many sign-up attempts. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} min.`, values };
  }

  const { fullName, email, password } = parsed.data;
  const passwordHash = await hashPassword(password);

  let userId: string;
  try {
    userId = await db.transaction(async (tx) => {
      const [user] = await tx.insert(users).values({ email, fullName, passwordHash }).returning({ id: users.id });
      const [subscription] = await tx
        .insert(subscriptions)
        .values({ userId: user.id, planTier: DEFAULT_PLAN_TIER, status: "ACTIVE" })
        .returning({ id: subscriptions.id });
      await logAudit(
        {
          siteId: null,
          actorId: user.id,
          action: "USER.REGISTERED",
          entityType: "user",
          entityId: user.id,
          newState: { planTier: DEFAULT_PLAN_TIER, subscriptionId: subscription.id },
        },
        tx,
      );
      return user.id;
    });
  } catch (err) {
    if (isEmailTaken(err)) {
      return { fieldErrors: { email: "An account with this email already exists" }, values };
    }
    logger.error({ err }, "registration failed");
    return { error: "Something went wrong. Please try again.", values };
  }

  await createSession(userId);
  logger.info({ user_id: userId }, "user registered");
  redirect(safeNextPath(formData.get("next")));
}

export async function loginAction(_prev: AuthFormState | undefined, formData: FormData): Promise<AuthFormState> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const values = { email: raw.email };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error), values };
  const { email, password } = parsed.data;

  const limitKey = `login:${await clientIp()}:${email}`;
  const limit = consumeRateLimit(limitKey, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return { error: `Too many attempts. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} min.`, values };
  }

  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  let valid = false;
  if (user) valid = await verifyPassword(password, user.passwordHash);
  else await verifyAgainstDummyHash(password);

  if (!user || !valid) {
    logger.warn({ reason: user ? "bad_password" : "unknown_email" }, "login failed");
    return { error: "Invalid email or password", values };
  }

  resetRateLimit(limitKey);
  await createSession(user.id);
  logger.info({ user_id: user.id }, "user logged in");
  redirect(safeNextPath(formData.get("next")));
}

export async function logoutAction(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
