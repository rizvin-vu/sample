import type { AnimationPreset } from "@/types/template";

/**
 * postMessage protocol between the Studio and its same-origin preview iframe
 * (`/dashboard/studio-frame`). The iframe gives the preview a real viewport, so mobile mode
 * evaluates the sections' responsive breakpoints at phone width.
 */

export const STUDIO_MESSAGE_SOURCE = "simplysite-studio";
export const STUDIO_FRAME_PATH = "/dashboard/studio-frame";

export interface FrameRenderPayload {
  siteId: string;
  fallbackName: string;
  templateAnimationPreset: AnimationPreset;
  paletteConfig: unknown;
  sectionsSchema: unknown;
}

export type ParentToFrameMessage =
  | { source: typeof STUDIO_MESSAGE_SOURCE; type: "render"; payload: FrameRenderPayload }
  | { source: typeof STUDIO_MESSAGE_SOURCE; type: "scrollTo"; sectionId: string }
  | { source: typeof STUDIO_MESSAGE_SOURCE; type: "highlight"; sectionId: string | null };

export type FrameToParentMessage =
  | { source: typeof STUDIO_MESSAGE_SOURCE; type: "ready" }
  | { source: typeof STUDIO_MESSAGE_SOURCE; type: "select"; sectionId: string };

export function isStudioMessage<T extends { source: string }>(data: unknown): data is T {
  return typeof data === "object" && data !== null && (data as { source?: unknown }).source === STUDIO_MESSAGE_SOURCE;
}
