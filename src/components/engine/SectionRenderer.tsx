import { BentoFeatureGrid } from "@/components/sections/BentoFeatureGrid";
import { ContactInquiryForm } from "@/components/sections/ContactInquiryForm";
import { CtaBanner } from "@/components/sections/CtaBanner";
import { HeroCenteredMinimal } from "@/components/sections/HeroCenteredMinimal";
import { HeroSplitShowcase } from "@/components/sections/HeroSplitShowcase";
import { PortfolioGallery } from "@/components/sections/PortfolioGallery";
import { ProductFeaturedDrop } from "@/components/sections/ProductFeaturedDrop";
import { ProductGridInteractive } from "@/components/sections/ProductGridInteractive";
import { ServicesCards } from "@/components/sections/ServicesCards";
import { StoreFooter } from "@/components/sections/StoreFooter";
import { StoreHighlights } from "@/components/sections/StoreHighlights";
import { TestimonialsMarquee } from "@/components/sections/TestimonialsMarquee";
import {
  sectionSchema,
  type AnimationPreset,
  type Section,
  type SectionOf,
  type SectionPropsOf,
  type SectionType,
} from "@/types/template";
import { AnimationProvider, EagerReveal } from "./MotionSection";
import type { RenderContext, SectionComponent } from "./types";

/** Sections likely above the fold (e.g. a highlights bar + hero) are rendered visible from SSR. */
const EAGER_SECTION_COUNT = 2;

const SECTION_COMPONENTS: { [T in SectionType]: SectionComponent<T> } = {
  HERO_SPLIT_SHOWCASE: HeroSplitShowcase,
  HERO_CENTERED_MINIMAL: HeroCenteredMinimal,
  BENTO_FEATURE_GRID: BentoFeatureGrid,
  SERVICES_CARDS: ServicesCards,
  PORTFOLIO_GALLERY: PortfolioGallery,
  TESTIMONIALS_MARQUEE: TestimonialsMarquee,
  CTA_BANNER: CtaBanner,
  CONTACT_INQUIRY_FORM: ContactInquiryForm,
  PRODUCT_GRID_INTERACTIVE: ProductGridInteractive,
  PRODUCT_FEATURED_DROP: ProductFeaturedDrop,
  STORE_HIGHLIGHTS: StoreHighlights,
  STORE_FOOTER: StoreFooter,
};

function renderSection<T extends SectionType>(section: SectionOf<T>, context: RenderContext) {
  // TS can't correlate `section.type` with the registry entry across the union; the map type guarantees it.
  const Component = SECTION_COMPONENTS[section.type as T] as SectionComponent<T>;
  const props = section.props as SectionPropsOf<T>;
  return <Component key={section.id} sectionId={section.id} props={props} context={context} />;
}

interface SectionRendererProps {
  /** Raw `sectionsSchema.sections` JSON; each block is validated independently. */
  sections: unknown;
  context: RenderContext;
  animationPreset: AnimationPreset;
  /** Render a placeholder for invalid blocks even in production (Studio preview). */
  showInvalid?: boolean;
}

/**
 * Maps `sections_schema` blocks to section components. Kept free of server-only imports so the
 * Studio canvas can render the exact same tree on the client.
 */
export function SectionRenderer({ sections, context, animationPreset, showInvalid = false }: SectionRendererProps) {
  const blocks = Array.isArray(sections) ? sections : [];
  let visibleIndex = 0;

  return (
    <AnimationProvider preset={animationPreset}>
      {blocks.map((raw, index) => {
        const parsed = sectionSchema.safeParse(raw);
        if (!parsed.success) {
          if (!showInvalid && process.env.NODE_ENV === "production") return null;
          const block = (raw ?? {}) as { id?: unknown; type?: unknown; visible?: unknown };
          if (block.visible === false) return null;
          return (
            <section
              key={`invalid-${index}`}
              id={typeof block.id === "string" ? block.id : undefined}
              className="m-4 rounded-md border border-dashed border-red-400 p-4 text-sm text-red-600"
            >
              {String(block.type ?? "Section")} has {parsed.error.issues.length} invalid field
              {parsed.error.issues.length === 1 ? "" : "s"}: {parsed.error.issues[0]?.message}
            </section>
          );
        }
        const section: Section = parsed.data;
        if (!section.visible) return null;
        const rendered = renderSection(section, context);
        return visibleIndex++ < EAGER_SECTION_COUNT ? (
          <EagerReveal key={section.id}>{rendered}</EagerReveal>
        ) : (
          rendered
        );
      })}
    </AnimationProvider>
  );
}
