import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = { title: "Create account · SimplySite" };

export default function RegisterPage() {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl shadow-zinc-900/5 sm:p-8">
      <h1 className="text-xl font-semibold tracking-tight">Create your account</h1>
      <p className="mt-1 text-sm text-zinc-600">
        Start on <span className="font-medium text-zinc-900">E-com Basic</span>: static sites and a 10-product store.
      </p>
      <div className="mt-6">
        <AuthForm mode="register" next="/dashboard" />
      </div>
    </div>
  );
}
