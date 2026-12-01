import type { ReactNode } from "react";
import type { BusinessInfo, DemoProduct, SectionPropsOf, SectionType } from "@/types/template";

export interface RenderContext {
  business: BusinessInfo;
  /** Live catalog products (same card shape); when present they replace template demo products. */
  products?: DemoProduct[];
  siteId?: string;
}

export interface SectionComponentProps<T extends SectionType> {
  sectionId: string;
  props: SectionPropsOf<T>;
  context: RenderContext;
}

export type SectionComponent<T extends SectionType> = (p: SectionComponentProps<T>) => ReactNode;
