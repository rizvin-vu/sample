import { businessInfoSchema, type AnimationPreset, type BusinessInfo, type DemoProduct } from "@/types/template";
import { SectionRenderer } from "./SectionRenderer";
import { SiteThemeRoot, resolvePaletteConfig } from "./ThemeStyleInjector";

interface SiteRendererProps {
  /** Raw `paletteConfig` JSON. */
  paletteConfig: unknown;
  /** Raw `sectionsSchema` JSON. */
  sectionsSchema: unknown;
  templateAnimationPreset: AnimationPreset;
  fallbackName: string;
  products?: DemoProduct[];
  siteId?: string;
  showInvalidSections?: boolean;
}

/** Full site: theme scope + fonts + sections. Shared by storefronts, template previews and the Studio. */
export function SiteRenderer({
  paletteConfig,
  sectionsSchema,
  templateAnimationPreset,
  fallbackName,
  products,
  siteId,
  showInvalidSections = false,
}: SiteRendererProps) {
  const palette = resolvePaletteConfig(paletteConfig);
  const schema = (sectionsSchema ?? {}) as { businessInfo?: unknown; sections?: unknown };
  const parsedBusiness = businessInfoSchema.safeParse(schema.businessInfo);
  const business: BusinessInfo = parsedBusiness.success ? parsedBusiness.data : { name: fallbackName };

  return (
    <SiteThemeRoot palette={palette}>
      <SectionRenderer
        sections={schema.sections}
        animationPreset={palette.animationPreset ?? templateAnimationPreset}
        context={{ business, products, siteId }}
        showInvalid={showInvalidSections}
      />
    </SiteThemeRoot>
  );
}
