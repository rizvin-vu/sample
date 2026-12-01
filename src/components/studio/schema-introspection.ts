import type { z } from "zod";

/**
 * Minimal zod v4 introspection used to generate the Studio's prop editors directly from the section
 * schemas in `src/types/template.ts` (so the editor can never drift from what the server accepts).
 */

export type Schema = z.ZodType;
export type Path = (string | number)[];

interface Check {
  _zod: { def: { check: string; minimum?: number; maximum?: number } };
}

interface Def {
  type: string;
  innerType?: Schema;
  defaultValue?: unknown;
  shape?: Record<string, Schema>;
  element?: Schema;
  entries?: Record<string, string | number>;
  options?: Schema[];
  values?: unknown[];
  format?: string;
  checks?: Check[];
}

export function defOf(schema: Schema): Def {
  return (schema as unknown as { def: Def }).def;
}

export interface Unwrapped {
  schema: Schema;
  optional: boolean;
  hasDefault: boolean;
  defaultValue?: unknown;
}

export function unwrap(schema: Schema): Unwrapped {
  let current = schema;
  let optional = false;
  let hasDefault = false;
  let defaultValue: unknown;
  for (;;) {
    const def = defOf(current);
    if ((def.type === "optional" || def.type === "nullable") && def.innerType) {
      optional = true;
      current = def.innerType;
    } else if ((def.type === "default" || def.type === "prefault") && def.innerType) {
      hasDefault = true;
      defaultValue = def.defaultValue;
      current = def.innerType;
    } else {
      return { schema: current, optional, hasDefault, defaultValue };
    }
  }
}

export function enumOptions(schema: Schema): (string | number)[] {
  const def = defOf(schema);
  if (def.type === "enum" && def.entries) return Object.values(def.entries);
  if (def.type === "union" && def.options) {
    return def.options.flatMap((o) => (defOf(o).values ?? []) as (string | number)[]);
  }
  return [];
}

export function isLiteralUnion(schema: Schema): boolean {
  const def = defOf(schema);
  return def.type === "union" && (def.options ?? []).every((o) => defOf(o).type === "literal");
}

export function stringBounds(schema: Schema): { min?: number; max?: number } {
  const s = schema as unknown as { minLength?: number | null; maxLength?: number | null };
  return { min: s.minLength ?? undefined, max: s.maxLength ?? undefined };
}

export function numberBounds(schema: Schema): { min?: number; max?: number } {
  const s = schema as unknown as { minValue?: number | null; maxValue?: number | null };
  const min = s.minValue ?? undefined;
  const max = s.maxValue ?? undefined;
  return {
    min: min !== undefined && Number.isFinite(min) && Math.abs(min) < Number.MAX_SAFE_INTEGER ? min : undefined,
    max: max !== undefined && Number.isFinite(max) && Math.abs(max) < Number.MAX_SAFE_INTEGER ? max : undefined,
  };
}

export function arrayBounds(schema: Schema): { min: number; max?: number } {
  let min = 0;
  let max: number | undefined;
  for (const check of defOf(schema).checks ?? []) {
    const d = check._zod.def;
    if (d.check === "min_length" && d.minimum !== undefined) min = d.minimum;
    if (d.check === "max_length" && d.maximum !== undefined) max = d.maximum;
  }
  return { min, max };
}

export function isImageObject(schema: Schema): boolean {
  const def = defOf(schema);
  if (def.type !== "object" || !def.shape) return false;
  const keys = Object.keys(def.shape);
  return keys.length === 2 && keys.includes("src") && keys.includes("alt");
}

const LABEL_OVERRIDES: Record<string, string> = {
  cta: "Button",
  primaryCta: "Primary button",
  secondaryCta: "Secondary button",
  href: "Link",
  src: "Image URL",
  alt: "Alt text",
  pricePaise: "Price (₹)",
  compareAtPricePaise: "Compare-at price (₹)",
  dropEndsAt: "Drop ends at",
  whatsapp: "WhatsApp number",
  logoUrl: "Logo URL",
  ctaLabel: "Button label",
  submitLabel: "Button label",
  demoProducts: "Products",
  hoverImage: "Hover image",
  showCategoryFilter: "Show category filter",
  showContactDetails: "Show contact details",
  showNewsletter: "Show newsletter",
};

export function humanize(key: string | number): string {
  if (typeof key === "number") return `Item ${key + 1}`;
  if (LABEL_OVERRIDES[key]) return LABEL_OVERRIDES[key];
  const words = key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[-_]/g, " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1200&q=80";

function randomId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

/** A schema-valid starter value for a newly added field or list item. */
export function createDefault(schema: Schema, key: string | number = ""): unknown {
  const { schema: inner, hasDefault, defaultValue } = unwrap(schema);
  if (hasDefault && defaultValue !== undefined) return structuredClone(defaultValue);
  const def = defOf(inner);
  const label = typeof key === "string" && key ? humanize(key) : "New item";

  switch (def.type) {
    case "string": {
      if (def.format === "url") return PLACEHOLDER_IMAGE;
      if (def.format === "datetime") return new Date(Date.now() + 7 * 86_400_000).toISOString();
      if (def.format === "email") return "hello@example.com";
      if (key === "href") return "#";
      if (key === "id") return randomId("item");
      const { max } = stringBounds(inner);
      return max ? label.slice(0, max) : label;
    }
    case "number": {
      const { min } = numberBounds(inner);
      return min ?? 0;
    }
    case "boolean":
      return false;
    case "enum":
    case "union":
      return enumOptions(inner)[0];
    case "literal":
      return def.values?.[0];
    case "array": {
      const { min } = arrayBounds(inner);
      return Array.from({ length: min }, () => createDefault(def.element as Schema));
    }
    case "object": {
      const out: Record<string, unknown> = {};
      for (const [k, child] of Object.entries(def.shape ?? {})) {
        const u = unwrap(child);
        if (u.optional && !u.hasDefault) continue;
        out[k] = createDefault(child, k);
      }
      return out;
    }
    default:
      return undefined;
  }
}

/** Clone for "add another": fresh ids so React keys and product ids stay unique. */
export function cloneWithFreshIds(value: unknown): unknown {
  const copy = structuredClone(value);
  if (copy && typeof copy === "object" && !Array.isArray(copy) && "id" in copy) {
    (copy as Record<string, unknown>).id = randomId("item");
  }
  return copy;
}

export function pathKey(path: Path): string {
  return path.join(".");
}

/** Immutable update; `undefined` removes the key from objects. */
export function setIn<T>(target: T, path: Path, value: unknown): T {
  if (path.length === 0) return value as T;
  const [head, ...rest] = path;
  if (Array.isArray(target)) {
    const copy = [...target];
    copy[head as number] = setIn(copy[head as number], rest, value);
    return copy as T;
  }
  const source = (target ?? {}) as Record<string, unknown>;
  const next = setIn(source[head as string], rest, value);
  const copy = { ...source };
  if (next === undefined) delete copy[head as string];
  else copy[head as string] = next;
  return copy as T;
}

export function getIn(target: unknown, path: Path): unknown {
  return path.reduce<unknown>(
    (acc, k) => (acc && typeof acc === "object" ? (acc as Record<string | number, unknown>)[k] : undefined),
    target,
  );
}
