"use client";

import { useState } from "react";
import { History, Loader2, PenLine, RotateCcw } from "lucide-react";
import { LocalTime } from "@/components/dashboard/LocalTime";
import { cn } from "@/lib/cn";
import type { HistoryEntry } from "@/lib/dashboard-data";

interface HistoryPanelProps {
  history: HistoryEntry[];
  liveVersionId: string | null;
  draftVersionNumber: number | null;
  templateNames: Record<string, string>;
  pendingVersionId: string | null;
  disabled: boolean;
  onRollback: (entry: HistoryEntry) => void;
}

export function HistoryPanel({
  history,
  liveVersionId,
  draftVersionNumber,
  templateNames,
  pendingVersionId,
  disabled,
  onRollback,
}: HistoryPanelProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  return (
    <div className="space-y-3 p-4">
      <div className="flex items-center gap-3 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/50 px-3 py-2.5">
        <span className="grid size-8 place-items-center rounded-lg bg-white text-indigo-600 shadow-sm">
          <PenLine className="size-4" aria-hidden />
        </span>
        <div className="text-xs">
          <p className="font-semibold text-zinc-900">
            {draftVersionNumber ? `Draft v${draftVersionNumber}` : "New draft"} · editing
          </p>
          <p className="text-zinc-500">Autosaved. Publish to make it live. Rollback restores a version as a new release.</p>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center px-4 py-10 text-center text-sm text-zinc-500">
          <History className="mb-2 size-6 text-zinc-300" aria-hidden />
          No published versions yet.
        </div>
      ) : (
        <ol className="relative space-y-2 before:absolute before:bottom-4 before:left-[1.15rem] before:top-4 before:w-px before:bg-zinc-200">
          {history.map((entry) => {
            const live = entry.id === liveVersionId;
            return (
              <li
                key={entry.id}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl border bg-white px-3 py-2.5",
                  live ? "border-emerald-200" : "border-zinc-200",
                )}
              >
                <span
                  className={cn(
                    "relative z-10 grid size-5 shrink-0 place-items-center rounded-full ring-4 ring-white",
                    live ? "bg-emerald-500" : "bg-zinc-300",
                  )}
                  aria-hidden
                >
                  <span className="size-1.5 rounded-full bg-white" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-semibold">
                    v{entry.versionNumber}
                    {live ? (
                      <span className="rounded-full bg-emerald-50 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-200">
                        Live
                      </span>
                    ) : null}
                  </p>
                  <p className="truncate text-[11px] text-zinc-500">
                    <LocalTime iso={entry.createdAt} /> · {templateNames[entry.templateId] ?? "Template"}
                  </p>
                </div>
                {live ? null : confirmingId === entry.id && pendingVersionId !== entry.id ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setConfirmingId(null)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setConfirmingId(null);
                        onRollback(entry);
                      }}
                      className="rounded-lg bg-zinc-900 px-2 py-1 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-50"
                    >
                      Go live
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => setConfirmingId(entry.id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 disabled:opacity-50"
                  >
                    {pendingVersionId === entry.id ? (
                      <Loader2 className="size-3.5 animate-spin" aria-hidden />
                    ) : (
                      <RotateCcw className="size-3.5" aria-hidden />
                    )}
                    Rollback
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
