import type { ReactNode } from "react";
import { FONT_STACKS, getPalette, paletteToConfig, readableOn } from "@/lib/palettes";
import { siteFontVariables } from "@/lib/fonts";

/** Restores visibility of motion elements (`data-motion`) when JavaScript is disabled. */
const MOTION_NOSCRIPT_CSS = "[data-motion]{opacity:1!important;transform:none!important;filter:none!important}";
import { paletteConfigSchema, type PaletteConfig } from "@/types/template";

/** Validates untrusted palette JSON; anything invalid falls back to the default palette. */
export function resolvePaletteConfig(raw: unknown): PaletteConfig {
  const parsed = paletteConfigSchema.safeParse(raw);
  return parsed.success ? parsed.data : paletteToConfig(getPalette(null));
}

export function paletteToCss(palette: PaletteConfig, selector: string): string {
  // Every value is schema-validated (hex colors, enum font keys, numeric radius) before interpolation.
  const vars: Record<string, string> = {
    "--primary": palette.primary,
    "--secondary": palette.secondary,
    "--bg": palette.background,
    "--background": palette.background,
    "--surface": palette.surface,
    "--text": palette.text,
    "--muted": palette.mutedText,
    "--border": palette.border,
    "--on-primary": readableOn(palette.primary),
    "--on-secondary": readableOn(palette.secondary),
    "--font-heading": FONT_STACKS[palette.fontHeading],
    "--font-body": FONT_STACKS[palette.fontBody],
    "--radius": palette.radius,
  };
  const body = Object.entries(vars)
    .map(([k, v]) => `${k}:${v};`)
    .join("");
  return `${selector}{${body}}`;
}

interface ThemeStyleInjectorProps {
  palette: unknown;
  /** Scope the variables (the site root by default, so dashboard chrome is unaffected). */
  selector?: string;
}

/** Server-rendered <style> mapping `paletteConfig` to CSS custom properties: no layout shift on switch. */
export function ThemeStyleInjector({ palette, selector = "[data-site-theme]" }: ThemeStyleInjectorProps) {
  const css = paletteToCss(resolvePaletteConfig(palette), selector);
  return <style data-theme-injector="" dangerouslySetInnerHTML={{ __html: css }} />;
}

/**
 * Root element of a rendered site: font variables + theme scope on the same element,
 * so `--font-heading: var(--font-playfair)` resolves where it is declared.
 */
export function SiteThemeRoot({ palette, children }: { palette: unknown; children: ReactNode }) {
  return (
    <div
      data-site-theme=""
      className={`${siteFontVariables} flex min-h-full flex-1 flex-col bg-bg font-copy text-fg antialiased`}
    >
      <ThemeStyleInjector palette={palette} />
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: MOTION_NOSCRIPT_CSS }} />
      </noscript>
      {children}
    </div>
  );
}
