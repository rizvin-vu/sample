import type { FontKey, PaletteConfig } from "@/types/template";

export interface Palette {
  id: string;
  name: string;
  description: string;
  mode: "light" | "dark";
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  border: string;
  fontHeading: FontKey;
  fontBody: FontKey;
  radius: string;
}

export const PALETTES = [
  {
    id: "midnight-studio",
    name: "Midnight Studio",
    description: "Deep ink canvas with electric violet and cyan accents.",
    mode: "dark",
    primary: "#7C5CFF",
    secondary: "#22D3EE",
    background: "#0B0D12",
    surface: "#151922",
    text: "#F4F5F7",
    mutedText: "#9AA3B2",
    border: "#262C38",
    fontHeading: "space-grotesk",
    fontBody: "inter",
    radius: "1rem",
  },
  {
    id: "rose-bakery",
    name: "Rose Bakery",
    description: "Soft blush tones with a raspberry glaze.",
    mode: "light",
    primary: "#C2385F",
    secondary: "#F2A65A",
    background: "#FFF7F5",
    surface: "#FFFFFF",
    text: "#3B1F23",
    mutedText: "#7E5A5E",
    border: "#F3D9D6",
    fontHeading: "fraunces",
    fontBody: "manrope",
    radius: "1.25rem",
  },
  {
    id: "emerald-organic",
    name: "Emerald Organic",
    description: "Fresh greens and honey gold for natural brands.",
    mode: "light",
    primary: "#2F7D4F",
    secondary: "#B8901C",
    background: "#F4F8F2",
    surface: "#FFFFFF",
    text: "#1B2E22",
    mutedText: "#56695C",
    border: "#D8E5D6",
    fontHeading: "dm-serif",
    fontBody: "manrope",
    radius: "1rem",
  },
  {
    id: "neo-brutalist",
    name: "Neo Brutalist",
    description: "Hard edges, heavy borders and loud orange.",
    mode: "light",
    primary: "#FF5C00",
    secondary: "#2563EB",
    background: "#FFFBEB",
    surface: "#FFFFFF",
    text: "#0A0A0A",
    mutedText: "#404040",
    border: "#0A0A0A",
    fontHeading: "space-grotesk",
    fontBody: "space-grotesk",
    radius: "0",
  },
  {
    id: "royal-indigo",
    name: "Royal Indigo",
    description: "Regal indigo with a gilded accent.",
    mode: "light",
    primary: "#4338CA",
    secondary: "#B7860B",
    background: "#F7F7FC",
    surface: "#FFFFFF",
    text: "#1E1B4B",
    mutedText: "#57567A",
    border: "#E0E0F0",
    fontHeading: "playfair",
    fontBody: "inter",
    radius: "0.75rem",
  },
  {
    id: "sunset-terracotta",
    name: "Sunset Terracotta",
    description: "Sun-baked clay warmed by a deep teal.",
    mode: "light",
    primary: "#B94E28",
    secondary: "#2F5D62",
    background: "#FBF4EE",
    surface: "#FFFDFB",
    text: "#3A2218",
    mutedText: "#755648",
    border: "#EBD8CB",
    fontHeading: "fraunces",
    fontBody: "outfit",
    radius: "0.875rem",
  },
  {
    id: "slate-minimal",
    name: "Slate Minimal",
    description: "Quiet slate neutrals with a crisp blue.",
    mode: "light",
    primary: "#0F172A",
    secondary: "#2563EB",
    background: "#F8FAFC",
    surface: "#FFFFFF",
    text: "#0F172A",
    mutedText: "#5B6B80",
    border: "#E2E8F0",
    fontHeading: "inter",
    fontBody: "inter",
    radius: "0.75rem",
  },
  {
    id: "cyber-lime",
    name: "Cyber Lime",
    description: "Pitch black with acid lime and hot pink.",
    mode: "dark",
    primary: "#C6FF00",
    secondary: "#FF2E88",
    background: "#0A0A0A",
    surface: "#151515",
    text: "#FAFAFA",
    mutedText: "#A3A3A3",
    border: "#2A2A2A",
    fontHeading: "jetbrains-mono",
    fontBody: "inter",
    radius: "0.5rem",
  },
  {
    id: "warm-sand",
    name: "Warm Sand",
    description: "Linen, sand and walnut for timeless boutiques.",
    mode: "light",
    primary: "#7A5232",
    secondary: "#5B7553",
    background: "#F6F1E9",
    surface: "#FFFCF7",
    text: "#2B2420",
    mutedText: "#6F635A",
    border: "#E6DCCD",
    fontHeading: "cormorant",
    fontBody: "manrope",
    radius: "0.5rem",
  },
  {
    id: "ocean-breeze",
    name: "Ocean Breeze",
    description: "Calm sea blues with a coral highlight.",
    mode: "light",
    primary: "#0E7490",
    secondary: "#E85D4A",
    background: "#F2F8FB",
    surface: "#FFFFFF",
    text: "#0C2A3A",
    mutedText: "#4A6575",
    border: "#D3E6EF",
    fontHeading: "outfit",
    fontBody: "inter",
    radius: "1.25rem",
  },
  {
    id: "monochrome-editorial",
    name: "Monochrome Editorial",
    description: "Newsprint black and white with a single red mark.",
    mode: "light",
    primary: "#111111",
    secondary: "#B91C1C",
    background: "#FFFFFF",
    surface: "#F5F5F4",
    text: "#111111",
    mutedText: "#57534E",
    border: "#D6D3D1",
    fontHeading: "playfair",
    fontBody: "inter",
    radius: "0",
  },
  {
    id: "amber-craft",
    name: "Amber Craft",
    description: "Smoky espresso with glowing amber.",
    mode: "dark",
    primary: "#F59E0B",
    secondary: "#E76F51",
    background: "#1C1410",
    surface: "#2A1F18",
    text: "#FBF3E8",
    mutedText: "#C4B2A0",
    border: "#3D2E24",
    fontHeading: "dm-serif",
    fontBody: "outfit",
    radius: "0.75rem",
  },
] as const satisfies readonly Palette[];

export type PaletteId = (typeof PALETTES)[number]["id"];

export const DEFAULT_PALETTE_ID: PaletteId = "slate-minimal";

const paletteById = new Map<string, Palette>(PALETTES.map((p) => [p.id, p]));

export function getPalette(id: string | null | undefined): Palette {
  return paletteById.get(id ?? "") ?? paletteById.get(DEFAULT_PALETTE_ID)!;
}

/** Palette -> the `paletteConfig` JSON stored on a site version. */
export function paletteToConfig(palette: Palette): PaletteConfig {
  return {
    paletteId: palette.id,
    primary: palette.primary,
    secondary: palette.secondary,
    background: palette.background,
    surface: palette.surface,
    text: palette.text,
    mutedText: palette.mutedText,
    border: palette.border,
    fontHeading: palette.fontHeading,
    fontBody: palette.fontBody,
    radius: palette.radius,
  };
}

/** CSS font stacks; `--font-*` variables are provided by next/font in `src/lib/fonts.ts`. */
export const FONT_STACKS: Record<FontKey, string> = {
  inter: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
  manrope: "var(--font-manrope), ui-sans-serif, system-ui, sans-serif",
  outfit: "var(--font-outfit), ui-sans-serif, system-ui, sans-serif",
  "space-grotesk": "var(--font-space-grotesk), ui-sans-serif, system-ui, sans-serif",
  playfair: "var(--font-playfair), ui-serif, Georgia, serif",
  fraunces: "var(--font-fraunces), ui-serif, Georgia, serif",
  "dm-serif": "var(--font-dm-serif), ui-serif, Georgia, serif",
  cormorant: "var(--font-cormorant), ui-serif, Georgia, serif",
  "jetbrains-mono": "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace",
};

/* ----------------------------- Contrast helpers ---------------------------- */

function toRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = Number.parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Near-black or white, whichever reads better on `hex`. */
export function readableOn(hex: string): string {
  const dark = "#0A0A0A";
  const light = "#FFFFFF";
  return contrastRatio(hex, dark) >= contrastRatio(hex, light) ? dark : light;
}
