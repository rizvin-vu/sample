"use client";

import { useEffect, useState } from "react";
import { SiteRenderer } from "@/components/engine/SiteRenderer";
import {
  STUDIO_MESSAGE_SOURCE,
  isStudioMessage,
  type FrameRenderPayload,
  type FrameToParentMessage,
  type ParentToFrameMessage,
} from "./protocol";

function postToParent(message: FrameToParentMessage) {
  window.parent.postMessage(message, window.location.origin);
}

/** Runs inside the Studio iframe: renders the draft it receives with the production renderer. */
export function StudioFrame() {
  const [payload, setPayload] = useState<FrameRenderPayload | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);

  useEffect(() => {
    if (window.parent === window) return;

    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      if (!isStudioMessage<ParentToFrameMessage>(event.data)) return;
      const message = event.data;
      if (message.type === "render") setPayload(message.payload);
      else if (message.type === "highlight") setHighlightId(message.sectionId);
      else if (message.type === "scrollTo") {
        document.getElementById(message.sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    // Links must not navigate the preview away from the Studio; section clicks select in the sidebar.
    function onClick(event: MouseEvent) {
      const target = event.target as Element | null;
      const anchor = target?.closest("a[href]");
      if (anchor) {
        event.preventDefault();
        const href = anchor.getAttribute("href") ?? "";
        if (href.startsWith("#") && href.length > 1) {
          document.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView({ behavior: "smooth" });
        }
      }
      const section = target?.closest("[data-site-theme] section[id]");
      if (section) postToParent({ source: STUDIO_MESSAGE_SOURCE, type: "select", sectionId: section.id });
    }

    function onSubmit(event: SubmitEvent) {
      event.preventDefault();
    }

    window.addEventListener("message", onMessage);
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    postToParent({ source: STUDIO_MESSAGE_SOURCE, type: "ready" });
    return () => {
      window.removeEventListener("message", onMessage);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, []);

  if (!payload) return null;

  const highlightCss = [
    "[data-site-theme] section[id]{cursor:pointer;transition:outline-color .15s}",
    "[data-site-theme] section[id]:hover{outline:2px dashed rgb(99 102 241 / .55);outline-offset:-2px}",
    highlightId ? `[data-site-theme] [id="${CSS.escape(highlightId)}"]{outline:2px solid rgb(99 102 241);outline-offset:-2px}` : "",
  ].join("");

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: highlightCss }} />
      <SiteRenderer
        siteId={payload.siteId}
        fallbackName={payload.fallbackName}
        templateAnimationPreset={payload.templateAnimationPreset}
        paletteConfig={payload.paletteConfig}
        sectionsSchema={payload.sectionsSchema}
        showInvalidSections
      />
    </>
  );
}
