import { getPalette, paletteToConfig } from "@/lib/palettes";
import type { PaletteConfig, SectionsSchema } from "@/types/template";

/** Template switching (Studio). Pure + client-safe: runs in the browser for an instant preview. */

export interface MergeTemplate {
  id: string;
  defaultPaletteId: string;
  defaultSchema: SectionsSchema;
}

export interface DraftContent {
  paletteConfig: PaletteConfig;
  sectionsSchema: SectionsSchema;
}

/** Structural equality where a missing key equals an `undefined` value. */
export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => deepEqual(v, b[i]));
  }
  const ao = a as Record<string, unknown>;
  const bo = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(ao), ...Object.keys(bo)]);
  for (const k of keys) if (!deepEqual(ao[k], bo[k])) return false;
  return true;
}

function findSection<T extends SectionsSchema["sections"][number]["type"]>(
  schema: SectionsSchema,
  type: T,
) {
  return schema.sections.find((s) => s.type === type) as
    | Extract<SectionsSchema["sections"][number], { type: T }>
    | undefined;
}

/** Sets the business name in a template's schema (used when a site is created). */
export function withBusinessName(schema: SectionsSchema, name: string): SectionsSchema {
  return { ...structuredClone(schema), businessInfo: { ...schema.businessInfo, name } };
}

/**
 * Builds the draft for `to` from the current draft. Anything the user changed relative to the
 * template they started from (`from`) is carried over: business info fields, the product grid's
 * products, the featured drop product and a non-default palette / animation preset.
 * Untouched demo content is replaced by the new template's.
 */
export function mergeIntoTemplate(current: DraftContent, from: MergeTemplate | undefined, to: MergeTemplate): DraftContent {
  const next = structuredClone(to.defaultSchema);
  const fromSchema = from?.defaultSchema;

  const currentInfo = current.sectionsSchema.businessInfo as Record<string, unknown>;
  const fromInfo = (fromSchema?.businessInfo ?? {}) as Record<string, unknown>;
  const mergedInfo = { ...next.businessInfo } as Record<string, unknown>;
  for (const key of new Set([...Object.keys(currentInfo), ...Object.keys(fromInfo)])) {
    const customized = key === "name" || !fromSchema || !deepEqual(currentInfo[key], fromInfo[key]);
    if (!customized) continue;
    if (currentInfo[key] === undefined) delete mergedInfo[key];
    else mergedInfo[key] = currentInfo[key];
  }
  next.businessInfo = mergedInfo as SectionsSchema["businessInfo"];

  const currentGrid = findSection(current.sectionsSchema, "PRODUCT_GRID_INTERACTIVE");
  const fromGrid = fromSchema && findSection(fromSchema, "PRODUCT_GRID_INTERACTIVE");
  const nextGrid = findSection(next, "PRODUCT_GRID_INTERACTIVE");
  if (
    currentGrid &&
    nextGrid &&
    currentGrid.props.demoProducts.length > 0 &&
    !deepEqual(currentGrid.props.demoProducts, fromGrid?.props.demoProducts)
  ) {
    nextGrid.props.demoProducts = structuredClone(currentGrid.props.demoProducts);
  }

  const currentDrop = findSection(current.sectionsSchema, "PRODUCT_FEATURED_DROP");
  const fromDrop = fromSchema && findSection(fromSchema, "PRODUCT_FEATURED_DROP");
  const nextDrop = findSection(next, "PRODUCT_FEATURED_DROP");
  if (currentDrop && nextDrop && !deepEqual(currentDrop.props.product, fromDrop?.props.product)) {
    nextDrop.props.product = structuredClone(currentDrop.props.product);
  }

  const { animationPreset, ...currentColors } = current.paletteConfig;
  const fromPalette = from ? paletteToConfig(getPalette(from.defaultPaletteId)) : undefined;
  const paletteCustomized = !fromPalette || !deepEqual(currentColors, fromPalette);
  const paletteConfig: PaletteConfig = {
    ...(paletteCustomized ? currentColors : paletteToConfig(getPalette(to.defaultPaletteId))),
    ...(animationPreset ? { animationPreset } : {}),
  };

  return { paletteConfig, sectionsSchema: next };
}
