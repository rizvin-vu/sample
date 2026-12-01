"use client";

import {
  ArrowDown,
  ArrowUp,
  Building2,
  ChevronDown,
  Eye,
  EyeOff,
  GalleryHorizontal,
  Grid3X3,
  LayoutGrid,
  LayoutPanelLeft,
  Mail,
  Megaphone,
  MessageSquareQuote,
  PanelBottom,
  Sparkles,
  Store,
  Timer,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { businessInfoSchema, sectionSchema, type SectionType, type SectionsSchema } from "@/types/template";
import { ObjectFields, type FieldErrors } from "./SchemaField";
import type { Path, Schema } from "./schema-introspection";

export const SECTION_META: Record<SectionType, { label: string; icon: LucideIcon }> = {
  HERO_SPLIT_SHOWCASE: { label: "Hero · Split showcase", icon: LayoutPanelLeft },
  HERO_CENTERED_MINIMAL: { label: "Hero · Centered", icon: Sparkles },
  BENTO_FEATURE_GRID: { label: "Bento feature grid", icon: LayoutGrid },
  SERVICES_CARDS: { label: "Services", icon: Wrench },
  PORTFOLIO_GALLERY: { label: "Gallery", icon: GalleryHorizontal },
  TESTIMONIALS_MARQUEE: { label: "Testimonials", icon: MessageSquareQuote },
  CTA_BANNER: { label: "Call to action", icon: Megaphone },
  CONTACT_INQUIRY_FORM: { label: "Contact form", icon: Mail },
  PRODUCT_GRID_INTERACTIVE: { label: "Product grid", icon: Grid3X3 },
  PRODUCT_FEATURED_DROP: { label: "Featured drop", icon: Timer },
  STORE_HIGHLIGHTS: { label: "Store highlights", icon: Store },
  STORE_FOOTER: { label: "Footer", icon: PanelBottom },
};

const PROPS_SCHEMAS = Object.fromEntries(
  sectionSchema.options.map((option) => [option.shape.type.value, option.shape.props as Schema]),
) as Record<SectionType, Schema>;

export const BUSINESS_ID = "__business__";

interface SectionsPanelProps {
  schema: SectionsSchema;
  businessErrors: FieldErrors;
  sectionErrors: Record<string, FieldErrors>;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChangeBusiness: (path: Path, value: unknown) => void;
  onChangeSection: (index: number, path: Path, value: unknown) => void;
  onToggleVisible: (index: number) => void;
  onMove: (index: number, direction: -1 | 1) => void;
}

function subtitle(props: Record<string, unknown>): string | null {
  for (const key of ["heading", "tagline", "eyebrow"]) {
    if (typeof props[key] === "string" && props[key]) return String(props[key]);
  }
  return null;
}

export function SectionsPanel({
  schema,
  businessErrors,
  sectionErrors,
  selectedId,
  onSelect,
  onChangeBusiness,
  onChangeSection,
  onToggleVisible,
  onMove,
}: SectionsPanelProps) {
  const businessOpen = selectedId === BUSINESS_ID;
  const businessHasErrors = Object.keys(businessErrors).length > 0;

  return (
    <div className="space-y-4 p-4">
      <div className={cn("overflow-hidden rounded-xl border bg-white", businessOpen ? "border-indigo-300 ring-2 ring-indigo-500/10" : "border-zinc-200")}>
        <button
          type="button"
          onClick={() => onSelect(businessOpen ? null : BUSINESS_ID)}
          aria-expanded={businessOpen}
          className="flex w-full items-center gap-3 px-3 py-2.5 text-left"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600">
            <Building2 className="size-4" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">Business info</span>
            <span className="block truncate text-xs text-zinc-500">
              Name, contact details & WhatsApp used across sections
            </span>
          </span>
          {businessHasErrors ? <span className="size-2 rounded-full bg-red-500" aria-label="Has errors" /> : null}
          <ChevronDown className={cn("size-4 text-zinc-400 transition", businessOpen && "rotate-180")} aria-hidden />
        </button>
        {businessOpen ? (
          <div className="space-y-3 border-t border-zinc-100 p-3">
            <ObjectFields
              schema={businessInfoSchema as unknown as Schema}
              value={schema.businessInfo}
              path={[]}
              onChange={onChangeBusiness}
              errors={businessErrors}
            />
          </div>
        ) : null}
      </div>

      <div>
        <h3 className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Page sections · {schema.sections.length}
        </h3>
        <ol className="space-y-2">
          {schema.sections.map((section, index) => {
            const meta = SECTION_META[section.type];
            const open = selectedId === section.id;
            const errors = sectionErrors[section.id] ?? {};
            const hasErrors = Object.keys(errors).length > 0;
            const Icon = meta.icon;
            return (
              <li
                key={section.id}
                id={`studio-section-${section.id}`}
                className={cn(
                  "overflow-hidden rounded-xl border bg-white transition",
                  open ? "border-indigo-300 ring-2 ring-indigo-500/10" : "border-zinc-200",
                  !section.visible && "bg-zinc-50",
                )}
              >
                <div className="flex items-center gap-1 pr-1.5">
                  <button
                    type="button"
                    onClick={() => onSelect(open ? null : section.id)}
                    aria-expanded={open}
                    className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pl-3 text-left"
                  >
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-lg",
                        section.visible ? "bg-zinc-100 text-zinc-700" : "bg-zinc-100 text-zinc-400",
                      )}
                    >
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className={cn("min-w-0 flex-1", !section.visible && "opacity-60")}>
                      <span className="flex items-center gap-1.5 text-sm font-semibold">
                        <span className="truncate">{meta.label}</span>
                        {hasErrors ? <span className="size-2 shrink-0 rounded-full bg-red-500" aria-label="Has errors" /> : null}
                      </span>
                      <span className="block truncate text-xs text-zinc-500">
                        {section.visible ? subtitle(section.props as Record<string, unknown>) ?? "\u00a0" : "Hidden"}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onMove(index, -1)}
                    disabled={index === 0}
                    className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-800 disabled:opacity-30"
                    aria-label={`Move ${meta.label} up`}
                  >
                    <ArrowUp className="size-3.5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMove(index, 1)}
                    disabled={index === schema.sections.length - 1}
                    className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-800 disabled:opacity-30"
                    aria-label={`Move ${meta.label} down`}
                  >
                    <ArrowDown className="size-3.5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleVisible(index)}
                    className={cn(
                      "rounded-md p-1.5 transition hover:bg-zinc-100",
                      section.visible ? "text-zinc-500 hover:text-zinc-800" : "text-zinc-400",
                    )}
                    aria-label={section.visible ? `Hide ${meta.label}` : `Show ${meta.label}`}
                    aria-pressed={!section.visible}
                  >
                    {section.visible ? <Eye className="size-4" aria-hidden /> : <EyeOff className="size-4" aria-hidden />}
                  </button>
                </div>
                {open ? (
                  <div className="space-y-3 border-t border-zinc-100 p-3">
                    <ObjectFields
                      schema={PROPS_SCHEMAS[section.type]}
                      value={section.props}
                      path={["props"]}
                      onChange={(path, value) => onChangeSection(index, path, value)}
                      errors={errors}
                    />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
