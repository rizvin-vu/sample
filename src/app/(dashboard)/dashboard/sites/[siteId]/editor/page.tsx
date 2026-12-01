import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { Studio } from "@/components/studio/Studio";
import { requireUser } from "@/lib/auth";
import { getEditorData, listTemplates } from "@/lib/dashboard-data";
import { siteUrl } from "@/lib/site-url";

export const metadata: Metadata = { title: "Studio · SimplySite" };

export default function EditorPage({ params }: PageProps<"/dashboard/sites/[siteId]/editor">) {
  return (
    <Suspense fallback={<StudioSkeleton />}>
      <EditorContent params={params} />
    </Suspense>
  );
}

async function EditorContent({ params }: Pick<PageProps<"/dashboard/sites/[siteId]/editor">, "params">) {
  const [{ siteId }, user] = await Promise.all([params, requireUser()]);
  if (!z.uuid().safeParse(siteId).success) notFound();

  // Ownership-scoped: another tenant's site id resolves to null -> 404.
  const [data, templates] = await Promise.all([getEditorData(user.id, siteId), listTemplates()]);
  if (!data) notFound();

  return (
    <Studio
      key={data.site.id}
      site={data.site}
      liveUrl={data.hostname ? siteUrl(data.hostname) : null}
      initialDraft={data.draft}
      initialHistory={data.history}
      templates={templates}
    />
  );
}

function StudioSkeleton() {
  return (
    <div className="flex h-dvh flex-col bg-zinc-100 font-sans" aria-busy="true" aria-label="Loading Studio">
      <div className="h-14 border-b border-zinc-200 bg-white" />
      <div className="flex min-h-0 flex-1">
        <div className="hidden w-[24rem] border-r border-zinc-200 bg-zinc-50 lg:block" />
        <div className="grid flex-1 place-items-center">
          <Loader2 className="size-6 animate-spin text-zinc-400" aria-hidden />
        </div>
      </div>
    </div>
  );
}
