import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { safeNextPath } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in · SimplySite" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl shadow-zinc-900/5 sm:p-8">
      <h1 className="text-xl font-semibold tracking-tight">Welcome back</h1>
      <p className="mt-1 text-sm text-zinc-600">Sign in to manage your sites.</p>
      <div className="mt-6">
        <Suspense fallback={<AuthForm mode="login" next="/dashboard" />}>
          <LoginFormWithNext searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function LoginFormWithNext({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { next } = await searchParams;
  return <AuthForm mode="login" next={safeNextPath(Array.isArray(next) ? next[0] : next)} />;
}
