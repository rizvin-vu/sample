"use client";

import { useState, useTransition } from "react";
import { FlaskConical, Loader2 } from "lucide-react";
import { switchPlanAction } from "@/app/(dashboard)/dashboard/actions";
import { PLANS, PLAN_TIERS, type PlanTier } from "@/lib/plans";

export function PlanSwitcher({ current }: { current: PlanTier }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <label
      className="flex items-center gap-2 rounded-lg border border-dashed border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs text-amber-900"
      title="Dev only: simulates a subscription change"
    >
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden />
      ) : (
        <FlaskConical className="size-3.5" aria-hidden />
      )}
      <span className="hidden font-medium sm:inline">Dev plan</span>
      <select
        aria-label="Switch plan (dev)"
        value={current}
        disabled={pending}
        onChange={(e) => {
          const tier = e.target.value;
          setError(null);
          startTransition(async () => {
            const res = await switchPlanAction(tier);
            if (!res.ok) setError(res.error ?? "Failed");
          });
        }}
        className="cursor-pointer rounded-md border border-amber-200 bg-white px-1.5 py-0.5 text-xs font-semibold text-amber-950 outline-none focus:ring-2 focus:ring-amber-400"
      >
        {PLAN_TIERS.map((tier) => (
          <option key={tier} value={tier}>
            {PLANS[tier].label}
          </option>
        ))}
      </select>
      {error ? <span className="text-red-600">{error}</span> : null}
    </label>
  );
}
