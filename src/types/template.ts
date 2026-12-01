import { z } from "zod";

/* -------------------------------------------------------------------------- */
/*                                  Primitives                                */
/* -------------------------------------------------------------------------- */

export const ANIMATION_PRESETS = ["SUBTLE", "BOUNCY", "CINEMATIC", "NONE"] as const;
export const animationPresetSchema = z.enum(ANIMATION_PRESETS);
export type AnimationPreset = z.infer<typeof animationPresetSchema>;

export const FONT_KEYS = [
  "inter",
  "manrope",
  "outfit",
  "space-grotesk",
  "playfair",
  "fraunces",
  "dm-serif",
  "cormorant",
  "jetbrains-mono",
] as const;
export const fontKeySchema = z.enum(FONT_KEYS);
export type FontKey = z.infer<typeof fontKeySchema>;

export const ICON_NAMES = [
  "sparkles",
  "zap",
  "shield-check",
  "heart",
  "star",
  "leaf",
  "truck",
  "clock",
  "phone",
  "mail",
  "map-pin",
  "camera",
  "palette",
  "code",
  "rocket",
  "gift",
  "coffee",
  "scissors",
  "stethoscope",
  "award",
  "users",
  "package",
  "refresh",
  "lock",
  "globe",
  "book",
  "play",
  "smile",
  "shopping-bag",
  "badge-check",
  "flame",
  "gem",
  "calendar",
  "headphones",
  "download",
  "message",
  "megaphone",
  "brush",
] as const;
export const iconNameSchema = z.enum(ICON_NAMES);
export type IconName = z.infer<typeof iconNameSchema>;

/** Hex only: values are interpolated into a <style> tag, so nothing else may get through. */
export const hexColorSchema = z
  .string()
  .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Expected a hex color like #1A2B3C");

const cssLengthSchema = z.string().regex(/^(?:0|\d{1,2}(?:\.\d{1,3})?(?:rem|px))$/, "Expected e.g. 0.75rem");

/** Blocks `javascript:` / `data:` and other script-capable schemes. */
export const safeHrefSchema = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine((v) => /^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(v), "Unsupported link");

export const imageUrlSchema = z.url({ protocol: /^https?$/ }).max(2048);

const shortText = (max: number) => z.string().trim().min(1).max(max);
const longText = (max: number) => z.string().trim().max(max);

export const imageSchema = z.object({
  src: imageUrlSchema,
  alt: longText(200).default(""),
});

export const ctaSchema = z.object({
  label: shortText(60),
  href: safeHrefSchema,
});

/* -------------------------------------------------------------------------- */
/*                                Palette config                              */
/* -------------------------------------------------------------------------- */

export const paletteConfigSchema = z.object({
  paletteId: z.string().max(64).optional(),
  primary: hexColorSchema,
  secondary: hexColorSchema,
  background: hexColorSchema,
  surface: hexColorSchema,
  text: hexColorSchema,
  mutedText: hexColorSchema,
  border: hexColorSchema,
  fontHeading: fontKeySchema,
  fontBody: fontKeySchema,
  radius: cssLengthSchema.default("0.75rem"),
  /** Overrides the template's default preset when set (Studio selector). */
  animationPreset: animationPresetSchema.optional(),
});
export type PaletteConfig = z.output<typeof paletteConfigSchema>;
export type PaletteConfigInput = z.input<typeof paletteConfigSchema>;

/* -------------------------------------------------------------------------- */
/*                                 Business info                              */
/* -------------------------------------------------------------------------- */

export const businessInfoSchema = z.object({
  name: shortText(80),
  tagline: longText(160).optional(),
  email: z.email().optional(),
  phone: longText(32).optional(),
  /** E.164 digits, e.g. 919876543210 (used for wa.me links). */
  whatsapp: z.string().regex(/^\+?[0-9]{8,15}$/).optional(),
  address: longText(240).optional(),
  logoUrl: imageUrlSchema.optional(),
});
export type BusinessInfo = z.output<typeof businessInfoSchema>;

/* -------------------------------------------------------------------------- */
/*                                Section props                               */
/* -------------------------------------------------------------------------- */

export const demoProductSchema = z.object({
  id: shortText(64),
  title: shortText(120),
  pricePaise: z.int().nonnegative(),
  compareAtPricePaise: z.int().nonnegative().optional(),
  image: imageSchema,
  hoverImage: imageSchema.optional(),
  category: shortText(40).optional(),
  badge: shortText(24).optional(),
});
export type DemoProduct = z.output<typeof demoProductSchema>;

const headingFields = {
  eyebrow: longText(60).optional(),
  heading: shortText(140),
  subheading: longText(400).optional(),
};

export const heroSplitShowcaseProps = z.object({
  ...headingFields,
  primaryCta: ctaSchema.optional(),
  secondaryCta: ctaSchema.optional(),
  image: imageSchema,
  imagePosition: z.enum(["left", "right"]).default("right"),
  stats: z
    .array(z.object({ value: shortText(16), label: shortText(40) }))
    .max(4)
    .default([]),
});

export const heroCenteredMinimalProps = z.object({
  ...headingFields,
  primaryCta: ctaSchema.optional(),
  secondaryCta: ctaSchema.optional(),
  avatar: imageSchema.optional(),
  backgroundImage: imageSchema.optional(),
});

export const bentoFeatureGridProps = z.object({
  ...headingFields,
  items: z
    .array(
      z.object({
        title: shortText(80),
        description: longText(240).default(""),
        icon: iconNameSchema.optional(),
        image: imageSchema.optional(),
        href: safeHrefSchema.optional(),
        size: z.enum(["sm", "md", "lg"]).default("sm"),
      }),
    )
    .min(1)
    .max(8),
});

export const servicesCardsProps = z.object({
  ...headingFields,
  services: z
    .array(
      z.object({
        title: shortText(80),
        description: longText(280).default(""),
        icon: iconNameSchema.optional(),
        priceLabel: longText(40).optional(),
        cta: ctaSchema.optional(),
      }),
    )
    .min(1)
    .max(9),
});

export const portfolioGalleryProps = z.object({
  ...headingFields,
  layout: z.enum(["masonry", "grid"]).default("masonry"),
  items: z
    .array(
      z.object({
        image: imageSchema,
        title: longText(80).optional(),
        category: longText(40).optional(),
        href: safeHrefSchema.optional(),
      }),
    )
    .min(1)
    .max(18),
});

export const testimonialsMarqueeProps = z.object({
  ...headingFields,
  speed: z.enum(["slow", "normal", "fast"]).default("normal"),
  testimonials: z
    .array(
      z.object({
        quote: shortText(400),
        author: shortText(60),
        role: longText(60).optional(),
        avatar: imageSchema.optional(),
        rating: z.int().min(1).max(5).optional(),
      }),
    )
    .min(1)
    .max(16),
});

export const ctaBannerProps = z.object({
  heading: shortText(140),
  subheading: longText(300).optional(),
  primaryCta: ctaSchema,
  secondaryCta: ctaSchema.optional(),
  variant: z.enum(["solid", "gradient", "outline"]).default("solid"),
});

export const contactInquiryFormProps = z.object({
  ...headingFields,
  channel: z.enum(["whatsapp", "email"]).default("whatsapp"),
  submitLabel: shortText(40).default("Send inquiry"),
  showContactDetails: z.boolean().default(true),
  hours: z
    .array(z.object({ day: shortText(24), time: shortText(32) }))
    .max(7)
    .default([]),
});

export const productGridInteractiveProps = z.object({
  ...headingFields,
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(3),
  showCategoryFilter: z.boolean().default(true),
  ctaLabel: shortText(30).default("Add to cart"),
  /** Shown in previews/templates; replaced by live catalog products on real storefronts. */
  demoProducts: z.array(demoProductSchema).max(24).default([]),
});

export const productFeaturedDropProps = z.object({
  ...headingFields,
  product: demoProductSchema,
  highlights: z.array(shortText(80)).max(6).default([]),
  dropEndsAt: z.iso.datetime().optional(),
  ctaLabel: shortText(30).default("Shop the drop"),
});

export const storeHighlightsProps = z.object({
  variant: z.enum(["bar", "cards"]).default("cards"),
  items: z
    .array(
      z.object({
        icon: iconNameSchema,
        title: shortText(60),
        description: longText(160).default(""),
      }),
    )
    .min(1)
    .max(6),
});

export const SOCIAL_PLATFORMS = ["instagram", "facebook", "x", "youtube", "linkedin", "whatsapp"] as const;

export const storeFooterProps = z.object({
  tagline: longText(160).optional(),
  columns: z
    .array(
      z.object({
        title: shortText(40),
        links: z.array(z.object({ label: shortText(40), href: safeHrefSchema })).max(8),
      }),
    )
    .max(4)
    .default([]),
  showNewsletter: z.boolean().default(false),
  newsletterHeading: longText(80).optional(),
  socials: z
    .array(z.object({ platform: z.enum(SOCIAL_PLATFORMS), href: safeHrefSchema }))
    .max(6)
    .default([]),
});

/* -------------------------------------------------------------------------- */
/*                                   Sections                                 */
/* -------------------------------------------------------------------------- */

const sectionOf = <T extends string, P extends z.ZodType>(type: T, props: P) =>
  z.object({
    id: z.string().min(1).max(64),
    type: z.literal(type),
    visible: z.boolean().default(true),
    props,
  });

export const sectionSchema = z.discriminatedUnion("type", [
  sectionOf("HERO_SPLIT_SHOWCASE", heroSplitShowcaseProps),
  sectionOf("HERO_CENTERED_MINIMAL", heroCenteredMinimalProps),
  sectionOf("BENTO_FEATURE_GRID", bentoFeatureGridProps),
  sectionOf("SERVICES_CARDS", servicesCardsProps),
  sectionOf("PORTFOLIO_GALLERY", portfolioGalleryProps),
  sectionOf("TESTIMONIALS_MARQUEE", testimonialsMarqueeProps),
  sectionOf("CTA_BANNER", ctaBannerProps),
  sectionOf("CONTACT_INQUIRY_FORM", contactInquiryFormProps),
  sectionOf("PRODUCT_GRID_INTERACTIVE", productGridInteractiveProps),
  sectionOf("PRODUCT_FEATURED_DROP", productFeaturedDropProps),
  sectionOf("STORE_HIGHLIGHTS", storeHighlightsProps),
  sectionOf("STORE_FOOTER", storeFooterProps),
]);

export type Section = z.output<typeof sectionSchema>;
export type SectionInput = z.input<typeof sectionSchema>;
export type SectionType = Section["type"];
export type SectionOf<T extends SectionType> = Extract<Section, { type: T }>;
export type SectionPropsOf<T extends SectionType> = SectionOf<T>["props"];

export const SECTION_TYPES = sectionSchema.options.map((o) => o.shape.type.value) as SectionType[];

export const sectionsSchemaSchema = z.object({
  businessInfo: businessInfoSchema,
  sections: z.array(sectionSchema).max(40),
});
export type SectionsSchema = z.output<typeof sectionsSchemaSchema>;
export type SectionsSchemaInput = z.input<typeof sectionsSchemaSchema>;

/* -------------------------------------------------------------------------- */
/*                                   Templates                                */
/* -------------------------------------------------------------------------- */

export const templateDefinitionSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: shortText(80),
  description: longText(300),
  category: z.enum(["STATIC", "ECOMMERCE"]),
  animationPreset: animationPresetSchema,
  defaultPaletteId: z.string().min(1).max(64),
  previewImage: imageUrlSchema,
  defaultSchema: sectionsSchemaSchema,
});
export type TemplateDefinitionInput = z.input<typeof templateDefinitionSchema>;
