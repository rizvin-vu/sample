"use client";

import { Check, Lock } from "lucide-react";
import { cn } from "@/lib/cn";
import type { TemplateSummary } from "@/lib/dashboard-data";

interface TemplatesPanelProps {
  templates: TemplateSummary[];
  currentTemplateId: string;
  siteType: "STATIC" | "ECOMMERCE";
  onSwitch: (templateId: string) => void;
}

export function TemplatesPanel({ templates, currentTemplateId, siteType, onSwitch }: TemplatesPanelProps) {
  return (
    <div className="space-y-3 p-4">
      <p className="px-1 text-xs leading-relaxed text-zinc-500">
        Switching keeps your business info, edited products and custom palette. Untouched demo content is
        replaced by the new template&apos;s.
      </p>
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {templates.map((template) => {
          const current = template.id === currentTemplateId;
          const locked = siteType === "STATIC" && template.category === "ECOMMERCE";
          return (
            <button
              key={template.id}
              type="button"
              disabled={current || locked}
              onClick={() => onSwitch(template.id)}
              title={locked ? "Storefront templates need an online-store site" : template.description}
              className={cn(
                "group overflow-hidden rounded-xl border bg-white text-left transition",
                current ? "border-indigo-600 ring-2 ring-indigo-600" : "border-zinc-200",
                !current && !locked && "hover:border-zinc-300 hover:shadow-md",
                locked && "cursor-not-allowed opacity-55",
              )}
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-zinc-100">
                {template.previewImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={template.previewImage}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover transition duration-300 group-enabled:group-hover:scale-[1.04]"
                  />
                ) : null}
                <span className="absolute left-1.5 top-1.5 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-700 shadow-sm">
                  {template.category === "ECOMMERCE" ? "Store" : "Website"}
                </span>
                {current ? (
                  <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-1 rounded-md bg-indigo-600 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">
                    <Check className="size-3" aria-hidden /> Current
                  </span>
                ) : locked ? (
                  <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-md bg-white/90 text-zinc-600 shadow-sm">
                    <Lock className="size-3" aria-hidden />
                  </span>
                ) : null}
              </div>
              <div className="p-2.5">
                <span className="block truncate text-xs font-semibold">{template.name}</span>
                <span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug text-zinc-500">
                  {template.description}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
