import type { Metadata } from "next";
import { StudioFrame } from "@/components/studio/StudioFrame";

export const metadata: Metadata = {
  title: "Studio preview",
  robots: { index: false, follow: false },
};

/** Data-free shell loaded in the Studio iframe; all content arrives via postMessage. */
export default function StudioFramePage() {
  return <StudioFrame />;
}
