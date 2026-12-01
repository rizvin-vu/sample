"use client";

import { useSyncExternalStore } from "react";

const subscribeMinute = (onChange: () => void) => {
  const id = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(id);
};

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const dateTimeFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

function relative(iso: string): string {
  const seconds = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 45) return "just now";
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), "minute");
  if (abs < 86_400) return rtf.format(Math.round(seconds / 3600), "hour");
  if (abs < 86_400 * 7) return rtf.format(Math.round(seconds / 86_400), "day");
  return dateTimeFormat.format(new Date(iso));
}

/**
 * Formats in the viewer's timezone. The server snapshot (used for SSR + hydration) is the plain
 * UTC date, so markup always matches; the local/relative text replaces it right after hydration.
 */
export function LocalTime({ iso, relative: isRelative = false, className }: { iso: string; relative?: boolean; className?: string }) {
  const text = useSyncExternalStore(
    subscribeMinute,
    () => (isRelative ? relative(iso) : dateTimeFormat.format(new Date(iso))),
    () => iso.slice(0, 10),
  );
  return (
    <time dateTime={iso} className={className}>
      {text}
    </time>
  );
}
