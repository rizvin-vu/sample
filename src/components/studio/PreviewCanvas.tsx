"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  STUDIO_FRAME_PATH,
  STUDIO_MESSAGE_SOURCE,
  isStudioMessage,
  type FrameRenderPayload,
  type FrameToParentMessage,
  type ParentToFrameMessage,
} from "./protocol";

export type Viewport = "desktop" | "mobile";

interface PreviewCanvasProps {
  payload: FrameRenderPayload;
  viewport: Viewport;
  selectedSectionId: string | null;
  scrollRequest: { sectionId: string; nonce: number } | null;
  onSelectSection: (sectionId: string) => void;
}

export function PreviewCanvas({ payload, viewport, selectedSectionId, scrollRequest, onSelectSection }: PreviewCanvasProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const latest = useRef({ payload, selectedSectionId, onSelectSection });

  useEffect(() => {
    latest.current = { payload, selectedSectionId, onSelectSection };
  }, [payload, selectedSectionId, onSelectSection]);

  useEffect(() => {
    const post = (message: ParentToFrameMessage) =>
      iframeRef.current?.contentWindow?.postMessage(message, window.location.origin);

    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (!isStudioMessage<FrameToParentMessage>(event.data)) return;

      if (event.data.type === "ready") {
        // Also covers iframe reloads: always re-send the current state.
        post({ source: STUDIO_MESSAGE_SOURCE, type: "render", payload: latest.current.payload });
        post({ source: STUDIO_MESSAGE_SOURCE, type: "highlight", sectionId: latest.current.selectedSectionId });
        setReady(true);
      } else if (event.data.type === "select") {
        latest.current.onSelectSection(event.data.sectionId);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    iframeRef.current?.contentWindow?.postMessage(
      { source: STUDIO_MESSAGE_SOURCE, type: "render", payload } satisfies ParentToFrameMessage,
      window.location.origin,
    );
  }, [ready, payload]);

  useEffect(() => {
    if (!ready) return;
    iframeRef.current?.contentWindow?.postMessage(
      { source: STUDIO_MESSAGE_SOURCE, type: "highlight", sectionId: selectedSectionId } satisfies ParentToFrameMessage,
      window.location.origin,
    );
  }, [ready, selectedSectionId]);

  useEffect(() => {
    if (!ready || !scrollRequest) return;
    iframeRef.current?.contentWindow?.postMessage(
      { source: STUDIO_MESSAGE_SOURCE, type: "scrollTo", sectionId: scrollRequest.sectionId } satisfies ParentToFrameMessage,
      window.location.origin,
    );
  }, [ready, scrollRequest]);

  return (
    <div className="flex h-full min-h-0 items-stretch justify-center overflow-auto bg-zinc-200/70 p-3 sm:p-5 [background-image:radial-gradient(circle,rgb(0_0_0/0.07)_1px,transparent_1px)] [background-size:16px_16px]">
      <div
        className={cn(
          "relative flex shrink-0 flex-col overflow-hidden bg-white shadow-2xl shadow-zinc-900/15 transition-[width,border-radius] duration-300 ease-out",
          viewport === "desktop"
            ? "w-full rounded-xl ring-1 ring-zinc-900/10"
            : "my-auto h-[min(100%,52rem)] w-[390px] rounded-[2.25rem] border-[10px] border-zinc-900",
        )}
      >
        {viewport === "desktop" ? (
          <div className="flex h-8 shrink-0 items-center gap-1.5 border-b border-zinc-200 bg-zinc-50 px-3" aria-hidden>
            <span className="size-2.5 rounded-full bg-zinc-300" />
            <span className="size-2.5 rounded-full bg-zinc-300" />
            <span className="size-2.5 rounded-full bg-zinc-300" />
          </div>
        ) : null}
        <iframe
          ref={iframeRef}
          src={STUDIO_FRAME_PATH}
          title="Live site preview"
          className="min-h-0 w-full flex-1 border-0 bg-white"
        />
        {!ready ? (
          <div className="absolute inset-0 grid place-items-center bg-white">
            <Loader2 className="size-6 animate-spin text-zinc-400" aria-label="Loading preview" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
