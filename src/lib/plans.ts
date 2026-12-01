export const PLAN_TIERS = ["STATIC", "ECOM_BASIC", "ECOM_PLUS", "ECOM_PRO"] as const;
export type PlanTier = (typeof PLAN_TIERS)[number];

export const DEFAULT_PLAN_TIER: PlanTier = "ECOM_BASIC";

export interface PlanInfo {
  label: string;
  /** Max active products; `null` = unlimited. */
  productLimit: number | null;
  allowsEcommerce: boolean;
}

export const PLANS: Record<PlanTier, PlanInfo> = {
  STATIC: { label: "Static", productLimit: 0, allowsEcommerce: false },
  ECOM_BASIC: { label: "E-com Basic", productLimit: 10, allowsEcommerce: true },
  ECOM_PLUS: { label: "E-com Plus", productLimit: 20, allowsEcommerce: true },
  ECOM_PRO: { label: "E-com Pro", productLimit: null, allowsEcommerce: true },
};

/** The plan switcher simulates billing; it must never be reachable in a real production deployment. */
export function isDevPlanSwitcherEnabled(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.ENABLE_DEV_PLAN_SWITCHER === "1";
}
