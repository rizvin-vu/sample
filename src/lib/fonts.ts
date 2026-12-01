import {
  Cormorant_Garamond,
  DM_Serif_Display,
  Fraunces,
  Inter,
  JetBrains_Mono,
  Manrope,
  Outfit,
  Playfair_Display,
  Space_Grotesk,
} from "next/font/google";

// preload: false — a site only uses two of these, and font files are fetched on first use.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap", preload: false });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap", preload: false });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap", preload: false });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  preload: false,
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  preload: false,
});
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", preload: false });
const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
  display: "swap",
  preload: false,
});
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
  preload: false,
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});

/** Class names that define every `--font-*` variable referenced by `FONT_STACKS`. */
export const siteFontVariables = [
  inter,
  manrope,
  outfit,
  spaceGrotesk,
  playfair,
  fraunces,
  dmSerif,
  cormorant,
  jetbrainsMono,
]
  .map((f) => f.variable)
  .join(" ");
