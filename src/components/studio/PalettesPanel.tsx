"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { PALETTES, paletteToConfig, type Palette } from "@/lib/palettes";
import { ANIMATION_PRESETS, FONT_KEYS, type AnimationPreset, type FontKey, type PaletteConfig } from "@/types/template";

const FONT_LABELS: Record<FontKey, string> = {
  inter: "Inter",
  manrope: "Manrope",
  outfit: "Outfit",
  "space-grotesk": "Space Grotesk",
  playfair: "Playfair Display",
  fraunces: "Fraunces",
  "dm-serif": "DM Serif Display",
  cormorant: "Cormorant Garamond",
  "jetbrains-mono": "JetBrains Mono",
};

const RADIUS_OPTIONS = [
  { value: "0", label: "Sharp" },
  { value: "0.5rem", label: "Soft" },
  { value: "0.75rem", label: "Rounded" },
  { value: "1.25rem", label: "Pill-ish" },
];

const PRESET_LABELS: Record<AnimationPreset, string> = {
  SUBTLE: "Subtle",
  BOUNCY: "Bouncy",
  CINEMATIC: "Cinematic",
  NONE: "None",
};

interface PalettesPanelProps {
  paletteConfig: PaletteConfig;
  templateAnimationPreset: AnimationPreset;
  onChange: (next: PaletteConfig) => void;
}

function Swatches({ palette }: { palette: Pick<Palette, "background" | "surface" | "primary" | "secondary" | "text"> }) {
  return (
    <div className="flex h-10 overflow-hidden rounded-md ring-1 ring-black/5">
      <span className="flex-[2]" style={{ background: palette.background }} />
      <span className="flex-1" style={{ background: palette.surface }} />
      <span className="flex-[2]" style={{ background: palette.primary }} />
      <span className="flex-1" style={{ background: palette.secondary }} />
      <span className="flex-1" style={{ background: palette.text }} />
    </div>
  );
}

export function PalettesPanel({ paletteConfig, templateAnimationPreset, onChange }: PalettesPanelProps) {
  const set = <K extends keyof PaletteConfig>(key: K, value: PaletteConfig[K] | undefined) => {
    const next = { ...paletteConfig };
    if (value === undefined) delete next[key];
    else next[key] = value;
    onChange(next);
  };

  return (
    <div className="space-y-6 p-4">
      <section>
        <h3 className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Color palettes</h3>
        <div className="grid grid-cols-2 gap-2.5">
          {PALETTES.map((palette) => {
            const active = paletteConfig.paletteId === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...paletteToConfig(palette),
                    ...(paletteConfig.animationPreset ? { animationPreset: paletteConfig.animationPreset } : {}),
                  })
                }
                aria-pressed={active}
                title={palette.description}
                className={cn(
                  "relative rounded-xl border bg-white p-2 text-left transition",
                  active ? "border-indigo-600 ring-2 ring-indigo-600" : "border-zinc-200 hover:border-zinc-300 hover:shadow-sm",
                )}
              >
                <Swatches palette={palette} />
                <span className="mt-2 block truncate text-xs font-semibold">{palette.name}</span>
                <span className="block truncate text-[11px] text-zinc-500">
                  {FONT_LABELS[palette.fontHeading]} · {palette.mode}
                </span>
                {active ? (
                  <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-indigo-600 text-white shadow">
                    <Check className="size-3" aria-hidden />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Animation</h3>
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-zinc-100 p-1">
          <button
            type="button"
            onClick={() => set("animationPreset", undefined)}
            aria-pressed={!paletteConfig.animationPreset}
            className={cn(
              "col-span-2 rounded-lg px-2 py-1.5 text-xs font-medium transition",
              !paletteConfig.animationPreset ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900",
            )}
          >
            Template default ({PRESET_LABELS[templateAnimationPreset]})
          </button>
          {ANIMATION_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => set("animationPreset", preset)}
              aria-pressed={paletteConfig.animationPreset === preset}
              className={cn(
                "rounded-lg px-2 py-1.5 text-xs font-medium transition",
                paletteConfig.animationPreset === preset
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-600 hover:text-zinc-900",
              )}
            >
              {PRESET_LABELS[preset]}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="px-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Typography & shape</h3>
        {(["fontHeading", "fontBody"] as const).map((key) => (
          <label key={key} className="block space-y-1">
            <span className="text-xs font-medium text-zinc-600">{key === "fontHeading" ? "Heading font" : "Body font"}</span>
            <select
              value={paletteConfig[key]}
              onChange={(e) => set(key, e.target.value as FontKey)}
              className="block w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            >
              {FONT_KEYS.map((font) => (
                <option key={font} value={font}>
                  {FONT_LABELS[font]}
                </option>
              ))}
            </select>
          </label>
        ))}
        <div className="space-y-1">
          <span className="text-xs font-medium text-zinc-600">Corner radius</span>
          <div className="grid grid-cols-4 gap-1.5">
            {RADIUS_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => set("radius", option.value)}
                aria-pressed={paletteConfig.radius === option.value}
                className={cn(
                  "rounded-md border px-1 py-1.5 text-[11px] font-medium transition",
                  paletteConfig.radius === option.value
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-zinc-200 text-zinc-600 hover:border-zinc-300",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
