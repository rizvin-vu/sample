import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SiteRenderer } from "@/components/engine/SiteRenderer";
import { getPalette, paletteToConfig } from "@/lib/palettes";
import { getTemplateBySlug } from "@/lib/sites";

interface TemplatePreviewProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ palette?: string }>;
}

/** Public live preview of a launch template, optionally with another palette (`?palette=<id>`). */
export default function TemplatePreviewPage(props: TemplatePreviewProps) {
  return (
    <Suspense fallback={<main className="flex-1" aria-busy="true" />}>
      <TemplatePreview {...props} />
    </Suspense>
  );
}

async function TemplatePreview({ params, searchParams }: TemplatePreviewProps) {
  const [{ slug }, { palette }] = await Promise.all([params, searchParams]);
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) notFound();

  const template = await getTemplateBySlug(slug);
  if (!template) notFound();

  return (
    <SiteRenderer
      fallbackName={template.name}
      paletteConfig={paletteToConfig(getPalette(palette ?? template.defaultPaletteId))}
      sectionsSchema={template.defaultSchema}
      templateAnimationPreset={template.animationPreset}
    />
  );
}
