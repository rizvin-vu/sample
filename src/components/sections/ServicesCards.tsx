import { ArrowRight } from "lucide-react";
import { MotionItem, MotionSection } from "@/components/engine/MotionSection";
import { SectionIcon } from "@/components/engine/icons";
import type { SectionComponentProps } from "@/components/engine/types";
import { Container, SectionHeader, sectionPadding } from "./shared";

export function ServicesCards({ sectionId, props }: SectionComponentProps<"SERVICES_CARDS">) {
  return (
    <MotionSection id={sectionId} className={sectionPadding}>
      <Container>
        <SectionHeader eyebrow={props.eyebrow} heading={props.heading} subheading={props.subheading} />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {props.services.map((service, index) => (
            <MotionItem key={service.title} className="h-full">
              <article className="group relative flex h-full flex-col rounded-site border border-border bg-surface p-7 transition duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-12 items-center justify-center rounded-site bg-primary text-on-primary">
                    {service.icon ? (
                      <SectionIcon name={service.icon} className="size-5" />
                    ) : (
                      <span className="font-display text-lg font-semibold">{index + 1}</span>
                    )}
                  </span>
                  {service.priceLabel ? (
                    <span className="rounded-full bg-secondary/15 px-3 py-1 text-xs font-semibold text-fg">
                      {service.priceLabel}
                    </span>
                  ) : null}
                </div>
                <h3 className="mt-6 font-display text-xl font-semibold">{service.title}</h3>
                {service.description ? (
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{service.description}</p>
                ) : (
                  <div className="flex-1" />
                )}
                {service.cta ? (
                  <a
                    href={service.cta.href}
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
                  >
                    {service.cta.label}
                    <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
                  </a>
                ) : null}
              </article>
            </MotionItem>
          ))}
        </div>
      </Container>
    </MotionSection>
  );
}
