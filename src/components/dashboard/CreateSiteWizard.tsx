"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Globe,
  Loader2,
  Lock,
  Plus,
  ShoppingBag,
  X,
  XCircle,
} from "lucide-react";
import { checkSubdomainAction, createSiteAction, type CreateSiteState } from "@/app/(dashboard)/dashboard/actions";
import { cn } from "@/lib/cn";
import type { TemplateSummary } from "@/lib/dashboard-data";
import { PLANS, type PlanTier } from "@/lib/plans";
import { RESERVED_SUBDOMAINS, SUBDOMAIN_PATTERN } from "@/lib/site-url";

type SiteType = "STATIC" | "ECOMMERCE";
type FieldErrors = NonNullable<Extract<CreateSiteState, { ok: false }>["fieldErrors"]>;
type Availability =
  | { state: "idle" }
  | { state: "checking" }
  | { state: "available" }
  | { state: "unavailable"; message: string };

const STEPS = ["Basics", "Address", "Template"] as const;
const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000";

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
}

function localSubdomainError(value: string): string | null {
  if (!value) return "Choose a subdomain";
  if (!SUBDOMAIN_PATTERN.test(value)) return "3–40 characters: lowercase letters, numbers and hyphens (not at the ends)";
  if (value.includes("--")) return "Consecutive hyphens are not allowed";
  if (RESERVED_SUBDOMAINS.has(value)) return "This subdomain is reserved";
  return null;
}

interface CreateSiteWizardProps {
  templates: TemplateSummary[];
  planTier: PlanTier;
  variant?: "primary" | "empty";
}

export function CreateSiteWizard({ templates, planTier, variant = "primary" }: CreateSiteWizardProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);

  const [name, setName] = useState("");
  const [siteType, setSiteType] = useState<SiteType>("STATIC");
  const [subdomain, setSubdomain] = useState("");
  const [subdomainEdited, setSubdomainEdited] = useState(false);
  const [templateId, setTemplateId] = useState<string | null>(null);

  const [availability, setAvailability] = useState<Availability>({ state: "idle" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, startSubmit] = useTransition();
  const [, startCheck] = useTransition();
  const checkTimer = useRef<number | undefined>(undefined);
  const latestSubdomain = useRef("");

  const ecommerceAllowed = PLANS[planTier].allowsEcommerce;
  const visibleTemplates = templates.filter((t) => t.category === siteType);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => () => window.clearTimeout(checkTimer.current), []);

  function reset() {
    setStep(0);
    setName("");
    setSiteType("STATIC");
    setSubdomain("");
    setSubdomainEdited(false);
    setTemplateId(null);
    setAvailability({ state: "idle" });
    setErrors({});
    setFormError(null);
  }

  function updateSubdomain(value: string) {
    setSubdomain(value);
    setErrors((e) => ({ ...e, subdomain: undefined }));
    latestSubdomain.current = value;
    window.clearTimeout(checkTimer.current);

    if (localSubdomainError(value)) {
      setAvailability({ state: "idle" });
      return;
    }
    setAvailability({ state: "checking" });
    checkTimer.current = window.setTimeout(() => {
      startCheck(async () => {
        const res = await checkSubdomainAction(value);
        if (latestSubdomain.current !== value) return;
        setAvailability(res.available ? { state: "available" } : { state: "unavailable", message: res.message });
      });
    }, 400);
  }

  function goTo(next: number) {
    setDirection(next > step ? 1 : -1);
    setStep(next);
  }

  function validateStep(index: number): boolean {
    if (index === 0) {
      const nameError = name.trim().length < 2 ? "Site name must be at least 2 characters" : undefined;
      const typeError = siteType === "ECOMMERCE" && !ecommerceAllowed ? "Upgrade to sell online" : undefined;
      setErrors((e) => ({ ...e, name: nameError, siteType: typeError }));
      return !nameError && !typeError;
    }
    if (index === 1) {
      const subdomainError =
        localSubdomainError(subdomain) ?? (availability.state === "unavailable" ? availability.message : undefined);
      setErrors((e) => ({ ...e, subdomain: subdomainError ?? undefined }));
      return !subdomainError;
    }
    const templateError = templateId && visibleTemplates.some((t) => t.id === templateId) ? undefined : "Pick a template";
    setErrors((e) => ({ ...e, templateId: templateError }));
    return !templateError;
  }

  function next() {
    if (!validateStep(step)) return;
    if (step === 0 && !subdomainEdited) updateSubdomain(slugify(name));
    goTo(step + 1);
  }

  function submit() {
    if (![0, 1, 2].every(validateStep)) return;
    setFormError(null);
    startSubmit(async () => {
      const res = await createSiteAction({ name, siteType, subdomain, templateId: templateId ?? "" });
      if (res && !res.ok) {
        setErrors(res.fieldErrors ?? {});
        setFormError(res.error ?? null);
        if (res.fieldErrors?.name || res.fieldErrors?.siteType) goTo(0);
        else if (res.fieldErrors?.subdomain) goTo(1);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          reset();
          setOpen(true);
        }}
        className={cn(
          "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600",
          variant === "primary"
            ? "bg-indigo-600 text-white hover:bg-indigo-500"
            : "bg-zinc-900 text-white hover:bg-zinc-800",
        )}
      >
        <Plus className="size-4" aria-hidden />
        Create new site
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        aria-labelledby="create-site-title"
        className="m-auto w-[min(100%-1.5rem,44rem)] overflow-hidden rounded-2xl border border-zinc-200 bg-white p-0 text-zinc-900 shadow-2xl backdrop:bg-zinc-950/50 backdrop:backdrop-blur-sm"
      >
        <div className="flex max-h-[min(90dvh,48rem)] flex-col">
          <header className="flex items-start justify-between gap-4 border-b border-zinc-100 px-5 py-4 sm:px-6">
            <div>
              <h2 id="create-site-title" className="text-lg font-semibold tracking-tight">
                Create a new site
              </h2>
              <ol className="mt-2 flex items-center gap-2 text-xs font-medium">
                {STEPS.map((label, i) => (
                  <li key={label} className="flex items-center gap-2">
                    <span
                      className={cn(
                        "grid size-5 place-items-center rounded-full text-[11px]",
                        i < step && "bg-indigo-600 text-white",
                        i === step && "bg-indigo-100 text-indigo-700 ring-1 ring-indigo-600",
                        i > step && "bg-zinc-100 text-zinc-500",
                      )}
                    >
                      {i < step ? <Check className="size-3" aria-hidden /> : i + 1}
                    </span>
                    <span className={i === step ? "text-zinc-900" : "text-zinc-500"}>{label}</span>
                    {i < STEPS.length - 1 ? <span className="h-px w-4 bg-zinc-200 sm:w-8" aria-hidden /> : null}
                  </li>
                ))}
              </ol>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
              aria-label="Close"
            >
              <X className="size-5" aria-hidden />
            </button>
          </header>

          <div className="relative flex-1 overflow-y-auto overflow-x-hidden px-5 py-5 sm:px-6">
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={step}
                custom={direction}
                initial={{ opacity: 0, x: direction * 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -24 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                {step === 0 ? (
                  <div className="space-y-6">
                    <div className="space-y-1.5">
                      <label htmlFor="site-name" className="block text-sm font-medium text-zinc-700">
                        Site name
                      </label>
                      <input
                        id="site-name"
                        autoFocus
                        value={name}
                        maxLength={80}
                        onChange={(e) => {
                          setName(e.target.value);
                          setErrors((er) => ({ ...er, name: undefined }));
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            next();
                          }
                        }}
                        placeholder="e.g. Sunrise Bakery"
                        className="block w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15"
                      />
                      {errors.name ? <p className="text-xs text-red-600">{errors.name}</p> : null}
                    </div>

                    <fieldset className="space-y-2">
                      <legend className="text-sm font-medium text-zinc-700">Site type</legend>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {(
                          [
                            {
                              value: "STATIC",
                              title: "Website",
                              body: "Portfolio, agency, clinic or link-in-bio pages.",
                              icon: Globe,
                              disabled: false,
                            },
                            {
                              value: "ECOMMERCE",
                              title: "Online store",
                              body: "Product catalog with WhatsApp or online checkout.",
                              icon: ShoppingBag,
                              disabled: !ecommerceAllowed,
                            },
                          ] as const
                        ).map((option) => (
                          <label
                            key={option.value}
                            className={cn(
                              "relative flex cursor-pointer gap-3 rounded-xl border p-4 transition",
                              siteType === option.value
                                ? "border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600"
                                : "border-zinc-200 hover:border-zinc-300",
                              option.disabled && "cursor-not-allowed opacity-60",
                            )}
                          >
                            <input
                              type="radio"
                              name="siteType"
                              value={option.value}
                              checked={siteType === option.value}
                              disabled={option.disabled}
                              onChange={() => {
                                setSiteType(option.value);
                                setTemplateId(null);
                                setErrors((er) => ({ ...er, siteType: undefined }));
                              }}
                              className="sr-only"
                            />
                            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-indigo-600 shadow-sm ring-1 ring-zinc-200">
                              <option.icon className="size-4" aria-hidden />
                            </span>
                            <span>
                              <span className="flex items-center gap-1.5 text-sm font-semibold">
                                {option.title}
                                {option.disabled ? <Lock className="size-3.5 text-zinc-400" aria-hidden /> : null}
                              </span>
                              <span className="mt-0.5 block text-xs text-zinc-600">
                                {option.disabled ? "Requires an E-com plan." : option.body}
                              </span>
                            </span>
                          </label>
                        ))}
                      </div>
                      {errors.siteType ? <p className="text-xs text-red-600">{errors.siteType}</p> : null}
                    </fieldset>
                  </div>
                ) : null}

                {step === 1 ? (
                  <div className="space-y-2">
                    <label htmlFor="subdomain" className="block text-sm font-medium text-zinc-700">
                      Subdomain
                    </label>
                    <div className="flex rounded-lg border border-zinc-300 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/15">
                      <input
                        id="subdomain"
                        autoFocus
                        value={subdomain}
                        maxLength={40}
                        spellCheck={false}
                        autoCapitalize="off"
                        onChange={(e) => {
                          setSubdomainEdited(true);
                          updateSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            next();
                          }
                        }}
                        placeholder="mybakery"
                        className="min-w-0 flex-1 rounded-l-lg bg-transparent px-3 py-2.5 text-sm outline-none"
                      />
                      <span className="flex items-center rounded-r-lg border-l border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-500">
                        .{ROOT_DOMAIN}
                      </span>
                    </div>
                    <div className="min-h-5 text-xs">
                      {errors.subdomain ? (
                        <p className="text-red-600">{errors.subdomain}</p>
                      ) : availability.state === "checking" ? (
                        <p className="flex items-center gap-1 text-zinc-500">
                          <Loader2 className="size-3 animate-spin" aria-hidden /> Checking availability…
                        </p>
                      ) : availability.state === "available" ? (
                        <p className="flex items-center gap-1 text-emerald-600">
                          <Check className="size-3.5" aria-hidden /> {subdomain}.{ROOT_DOMAIN} is available
                        </p>
                      ) : availability.state === "unavailable" ? (
                        <p className="flex items-center gap-1 text-red-600">
                          <XCircle className="size-3.5" aria-hidden /> {availability.message}
                        </p>
                      ) : (
                        <p className="text-zinc-500">Your site will be live at this address right away.</p>
                      )}
                    </div>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className="space-y-3">
                    <p className="text-sm text-zinc-600">
                      Pick a starting point. You can switch templates any time in the Studio.
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {visibleTemplates.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setTemplateId(t.id);
                            setErrors((er) => ({ ...er, templateId: undefined }));
                          }}
                          aria-pressed={templateId === t.id}
                          className={cn(
                            "group overflow-hidden rounded-xl border text-left transition",
                            templateId === t.id
                              ? "border-indigo-600 ring-2 ring-indigo-600"
                              : "border-zinc-200 hover:border-zinc-300 hover:shadow-md",
                          )}
                        >
                          <div className="relative aspect-[16/9] overflow-hidden bg-zinc-100">
                            {t.previewImage ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={t.previewImage}
                                alt=""
                                loading="lazy"
                                className="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
                              />
                            ) : null}
                            {templateId === t.id ? (
                              <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-indigo-600 text-white shadow">
                                <Check className="size-3.5" aria-hidden />
                              </span>
                            ) : null}
                          </div>
                          <div className="p-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold">{t.name}</span>
                              <a
                                href={`/templates/${t.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500"
                              >
                                Preview <ExternalLink className="size-3" aria-hidden />
                              </a>
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs text-zinc-600">{t.description}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                    {errors.templateId ? <p className="text-xs text-red-600">{errors.templateId}</p> : null}
                  </div>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>

          <footer className="flex items-center justify-between gap-3 border-t border-zinc-100 bg-zinc-50/60 px-5 py-3.5 sm:px-6">
            <div className="min-w-0 text-xs text-red-600">{formError}</div>
            <div className="flex shrink-0 items-center gap-2">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => goTo(step - 1)}
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
                >
                  <ArrowLeft className="size-4" aria-hidden /> Back
                </button>
              ) : null}
              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={next}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
                >
                  Continue <ArrowRight className="size-4" aria-hidden />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submit}
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-70"
                >
                  {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                  {submitting ? "Creating…" : "Create & publish v1"}
                </button>
              )}
            </div>
          </footer>
        </div>
      </dialog>
    </>
  );
}
