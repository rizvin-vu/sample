import { Suspense } from "react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { SiteRenderer } from "@/components/engine/SiteRenderer";
import { getPublishedSite } from "@/lib/sites";

interface SitePageProps {
  params: Promise<{ siteId: string; slug?: string[] }>;
}

// Internal tenant route. Reached only via the proxy rewrite from a tenant hostname.
export default function SitePage({ params }: SitePageProps) {
  return (
    <Suspense fallback={<main className="flex-1" aria-busy="true" />}>
      <SiteContent params={params} />
    </Suspense>
  );
}

async function SiteContent({ params }: SitePageProps) {
  const { siteId } = await params;
  if (!z.uuid().safeParse(siteId).success) notFound();

  const site = await getPublishedSite(siteId);
  if (!site) notFound();

  return (
    <SiteRenderer
      siteId={site.siteId}
      fallbackName={site.name}
      paletteConfig={site.paletteConfig}
      sectionsSchema={site.sectionsSchema}
      templateAnimationPreset={site.templateAnimationPreset}
    />
  );
}
