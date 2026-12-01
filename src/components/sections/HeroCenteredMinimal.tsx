import { MotionItem, MotionSection } from "@/components/engine/MotionSection";
import type { SectionComponentProps } from "@/components/engine/types";
import { Container, CtaLink, SectionImage } from "./shared";

export function HeroCenteredMinimal({ sectionId, props }: SectionComponentProps<"HERO_CENTERED_MINIMAL">) {
  return (
    <MotionSection id={sectionId} className="relative isolate overflow-hidden py-20 sm:py-28 lg:py-36">
      {props.backgroundImage ? (
        <>
          <SectionImage
            src={props.backgroundImage.src}
            alt={props.backgroundImage.alt}
            priority
            className="absolute inset-0 -z-20 size-full object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-bg/80 backdrop-blur-[2px]" />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-[32rem] bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_oklab,var(--primary)_22%,transparent),transparent)]"
        />
      )}

      <Container className="flex flex-col items-center text-center">
        {props.avatar ? (
          <MotionItem>
            <SectionImage
              src={props.avatar.src}
              alt={props.avatar.alt}
              priority
              className="mb-8 size-24 rounded-full border-4 border-surface object-cover shadow-lg ring-2 ring-primary/40"
            />
          </MotionItem>
        ) : null}
        {props.eyebrow ? (
          <MotionItem>
            <p className="text-xs font-semibold tracking-[0.25em] text-primary uppercase">{props.eyebrow}</p>
          </MotionItem>
        ) : null}
        <MotionItem>
          <h1 className="mt-4 max-w-4xl font-display text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            {props.heading}
          </h1>
        </MotionItem>
        {props.subheading ? (
          <MotionItem>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-muted sm:text-xl">
              {props.subheading}
            </p>
          </MotionItem>
        ) : null}
        {props.primaryCta || props.secondaryCta ? (
          <MotionItem className="mt-10 flex flex-wrap justify-center gap-3">
            {props.primaryCta ? <CtaLink {...props.primaryCta} arrow /> : null}
            {props.secondaryCta ? <CtaLink {...props.secondaryCta} variant="secondary" /> : null}
          </MotionItem>
        ) : null}
      </Container>
    </MotionSection>
  );
}
