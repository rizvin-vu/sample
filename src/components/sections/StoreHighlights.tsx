import { MotionItem, MotionSection } from "@/components/engine/MotionSection";
import { SectionIcon } from "@/components/engine/icons";
import type { SectionComponentProps } from "@/components/engine/types";
import { Container } from "./shared";

export function StoreHighlights({ sectionId, props }: SectionComponentProps<"STORE_HIGHLIGHTS">) {
  if (props.variant === "bar") {
    return (
      <MotionSection id={sectionId} className="border-y border-border bg-surface" aria-label="Store highlights">
        <Container className="grid grid-cols-2 gap-x-6 gap-y-5 py-6 md:flex md:items-center md:justify-between">
          {props.items.map((item) => (
            <MotionItem key={item.title} className="flex items-center gap-3">
              <SectionIcon name={item.icon} className="size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold">{item.title}</p>
                {item.description ? <p className="text-xs text-muted">{item.description}</p> : null}
              </div>
            </MotionItem>
          ))}
        </Container>
      </MotionSection>
    );
  }

  return (
    <MotionSection id={sectionId} className="py-12 sm:py-16" aria-label="Store highlights">
      <Container className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {props.items.map((item) => (
          <MotionItem key={item.title}>
            <div className="flex h-full flex-col items-start rounded-site border border-border bg-surface p-6">
              <span className="inline-flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <SectionIcon name={item.icon} className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-semibold">{item.title}</h3>
              {item.description ? <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.description}</p> : null}
            </div>
          </MotionItem>
        ))}
      </Container>
    </MotionSection>
  );
}
