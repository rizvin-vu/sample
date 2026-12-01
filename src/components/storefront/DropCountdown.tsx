"use client";

import { useSyncExternalStore } from "react";

function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}

const nowInSeconds = () => Math.floor(Date.now() / 1000);

const pad = (n: number) => String(n).padStart(2, "0");

export function DropCountdown({ endsAt }: { endsAt: string }) {
  // null on the server / during hydration (no clock mismatch), then ticks every second.
  const now = useSyncExternalStore(subscribe, nowInSeconds, () => null);
  const end = Math.floor(new Date(endsAt).getTime() / 1000);
  const remaining = now === null ? null : Math.max(0, end - now);

  if (remaining === 0) {
    return <p className="text-sm font-semibold text-secondary">This drop has ended. Restocks announced soon.</p>;
  }

  const units: Array<[string, number | null]> = [
    ["Days", remaining === null ? null : Math.floor(remaining / 86400)],
    ["Hrs", remaining === null ? null : Math.floor((remaining % 86400) / 3600)],
    ["Min", remaining === null ? null : Math.floor((remaining % 3600) / 60)],
    ["Sec", remaining === null ? null : remaining % 60],
  ];

  return (
    <div className="flex gap-2" role="timer" aria-label="Time left in this drop">
      {units.map(([label, value]) => (
        <div
          key={label}
          className="flex min-w-16 flex-col items-center rounded-site border border-border bg-surface px-3 py-2"
        >
          <span className="font-display text-2xl font-semibold tabular-nums">{value === null ? "--" : pad(value)}</span>
          <span className="text-[10px] font-medium tracking-[0.18em] text-muted uppercase">{label}</span>
        </div>
      ))}
    </div>
  );
}
