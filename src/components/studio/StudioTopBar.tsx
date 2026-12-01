"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CircleDot,
  ExternalLink,
  Eye,
  Loader2,
  Monitor,
  PencilLine,
  Rocket,
  Smartphone,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { Viewport } from "./PreviewCanvas";

export type SaveState = "saved" | "dirty" | "saving" | "invalid" | "error";

interface StudioTopBarProps {
  siteName: string;
  liveUrl: string | null;
  viewport: Viewport;
  onViewportChange: (viewport: Viewport) => void;
  mobilePane: "edit" | "preview";
  onMobilePaneChange: (pane: "edit" | "preview") => void;
  saveState: SaveState;
  saveError: string | null;
  invalidCount: number;
  onRetrySave: () => void;
  publishing: boolean;
  onPublish: () => void;
}

function SaveStatus({
  state,
  error,
  invalidCount,
  onRetry,
}: {
  state: SaveState;
  error: string | null;
  invalidCount: number;
  onRetry: () => void;
}) {
  const base = "inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium";
  switch (state) {
    case "saved":
      return (
        <span className={cn(base, "text-zinc-500")} role="status">
          <Check className="size-3.5 text-emerald-600" aria-hidden /> Saved
        </span>
      );
    case "saving":
      return (
        <span className={cn(base, "text-zinc-500")} role="status">
          <Loader2 className="size-3.5 animate-spin" aria-hidden /> Saving...
        </span>
      );
    case "dirty":
      return (
        <span className={cn(base, "text-zinc-500")} role="status">
          <CircleDot className="size-3.5 text-amber-500" aria-hidden /> Unsaved changes
        </span>
      );
    case "invalid":
      return (
        <span className={cn(base, "text-amber-700")} role="status">
          <AlertTriangle className="size-3.5" aria-hidden />
          Fix {invalidCount} {invalidCount === 1 ? "field" : "fields"} to save
        </span>
      );
    case "error":
      return (
        <button type="button" onClick={onRetry} className={cn(base, "text-red-600 hover:underline")} title={error ?? undefined}>
          <AlertTriangle className="size-3.5" aria-hidden /> Save failed · Retry
        </button>
      );
  }
}

const segmentClass = (active: boolean) =>
  cn(
    "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition",
    active ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900",
  );

export function StudioTopBar({
  siteName,
  liveUrl,
  viewport,
  onViewportChange,
  mobilePane,
  onMobilePaneChange,
  saveState,
  saveError,
  invalidCount,
  onRetrySave,
  publishing,
  onPublish,
}: StudioTopBarProps) {
  return (
    <header className="z-20 flex h-14 shrink-0 items-center gap-2 border-b border-zinc-200 bg-white px-2 sm:gap-3 sm:px-3">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
        aria-label="Back to dashboard"
      >
        <ArrowLeft className="size-4" aria-hidden />
        <span className="hidden md:inline">Dashboard</span>
      </Link>
      <span className="hidden h-5 w-px bg-zinc-200 sm:block" aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col justify-center sm:flex-row sm:items-center sm:gap-3">
        <h1 className="truncate text-sm font-semibold">{siteName}</h1>
        <SaveStatus state={saveState} error={saveError} invalidCount={invalidCount} onRetry={onRetrySave} />
      </div>

      <div className="flex items-center rounded-lg bg-zinc-100 p-0.5 lg:hidden" role="group" aria-label="Pane">
        <button type="button" onClick={() => onMobilePaneChange("edit")} className={segmentClass(mobilePane === "edit")} aria-pressed={mobilePane === "edit"}>
          <PencilLine className="size-3.5" aria-hidden />
          <span className="sr-only sm:not-sr-only">Edit</span>
        </button>
        <button type="button" onClick={() => onMobilePaneChange("preview")} className={segmentClass(mobilePane === "preview")} aria-pressed={mobilePane === "preview"}>
          <Eye className="size-3.5" aria-hidden />
          <span className="sr-only sm:not-sr-only">Preview</span>
        </button>
      </div>

      <div className="hidden items-center rounded-lg bg-zinc-100 p-0.5 md:flex" role="group" aria-label="Preview viewport">
        <button type="button" onClick={() => onViewportChange("desktop")} className={segmentClass(viewport === "desktop")} aria-pressed={viewport === "desktop"}>
          <Monitor className="size-3.5" aria-hidden /> Desktop
        </button>
        <button type="button" onClick={() => onViewportChange("mobile")} className={segmentClass(viewport === "mobile")} aria-pressed={viewport === "mobile"}>
          <Smartphone className="size-3.5" aria-hidden /> Mobile
        </button>
      </div>

      {liveUrl ? (
        <a
          href={liveUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
          aria-label="View live site"
        >
          <ExternalLink className="size-4" aria-hidden />
          <span className="hidden xl:inline">View Live Site</span>
        </a>
      ) : null}

      <button
        type="button"
        onClick={onPublish}
        disabled={publishing}
        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-70"
      >
        {publishing ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Rocket className="size-4" aria-hidden />}
        {publishing ? "Publishing…" : "Publish"}
      </button>
    </header>
  );
}
