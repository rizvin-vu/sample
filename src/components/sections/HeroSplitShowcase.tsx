import { MotionItem, MotionSection } from "@/components/engine/MotionSection";
import type { SectionComponentProps } from "@/components/engine/types";
import { Container, CtaLink, SectionImage, cn } from "./shared";

export function HeroSplitShowcase({ sectionId, props }: SectionComponentProps<"HERO_SPLIT_SHOWCASE">) {
  const imageLeft = props.imagePosition === "left";

  return (
    <MotionSection id={sectionId} className="relative overflow-hidden py-14 sm:py-20 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 size-[36rem] rounded-full bg-primary/10 blur-3xl"
      />
      <Container className="relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className={cn(imageLeft && "lg:order-2")}>
          {props.eyebrow ? (
            <MotionItem>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
                <span className="size-1.5 rounded-full bg-primary" />
                {props.eyebrow}
              </span>
            </MotionItem>
          ) : null}
          <MotionItem>
            <h1 className="mt-5 font-display text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {props.heading}
            </h1>
          </MotionItem>
          {props.subheading ? (
            <MotionItem>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-muted">{props.subheading}</p>
            </MotionItem>
          ) : null}
          {props.primaryCta || props.secondaryCta ? (
            <MotionItem className="mt-8 flex flex-wrap gap-3">
              {props.primaryCta ? <CtaLink {...props.primaryCta} arrow /> : null}
              {props.secondaryCta ? <CtaLink {...props.secondaryCta} variant="secondary" /> : null}
            </MotionItem>
          ) : null}
          {props.stats.length > 0 ? (
            <MotionItem className="mt-12 grid grid-cols-2 gap-6 border-t border-border pt-8 sm:grid-cols-4">
              {props.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-2xl font-semibold sm:text-3xl">{stat.value}</p>
                  <p className="mt-1 text-xs text-muted">{stat.label}</p>
                </div>
              ))}
            </MotionItem>
          ) : null}
        </div>

        <MotionItem className={cn("relative", imageLeft && "lg:order-1")}>
          <div
            aria-hidden="true"
            className="absolute -inset-4 rotate-2 rounded-site bg-linear-to-br from-primary/25 to-secondary/25"
          />
          <SectionImage
            src={props.image.src}
            alt={props.image.alt}
            priority
            className="relative aspect-4/5 w-full rounded-site border border-border object-cover shadow-2xl sm:aspect-5/4 lg:aspect-4/5"
          />
        </MotionItem>
      </Container>
    </MotionSection>
  );
}
