import { MotionItem, MotionSection } from "@/components/engine/MotionSection";
import type { SectionComponentProps } from "@/components/engine/types";
import { Container, CtaLink, cn, sectionPadding } from "./shared";

export function CtaBanner({ sectionId, props }: SectionComponentProps<"CTA_BANNER">) {
  const outline = props.variant === "outline";

  return (
    <MotionSection id={sectionId} className={sectionPadding}>
      <Container>
        <MotionItem>
          <div
            className={cn(
              "relative overflow-hidden rounded-site px-6 py-14 text-center sm:px-16 sm:py-20",
              props.variant === "solid" && "bg-primary text-on-primary",
              props.variant === "gradient" && "bg-linear-to-br from-primary via-primary to-secondary text-on-primary",
              outline && "border-2 border-primary bg-surface text-fg",
            )}
          >
            {!outline ? (
              <>
                <div aria-hidden="true" className="absolute -top-24 -left-24 size-72 rounded-full bg-on-primary/10 blur-2xl" />
                <div aria-hidden="true" className="absolute -right-16 -bottom-28 size-80 rounded-full bg-on-primary/10 blur-2xl" />
              </>
            ) : null}
            <div className="relative mx-auto max-w-2xl">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
                {props.heading}
              </h2>
              {props.subheading ? (
                <p className={cn("mt-5 text-lg text-pretty", outline ? "text-muted" : "opacity-85")}>
                  {props.subheading}
                </p>
              ) : null}
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <CtaLink {...props.primaryCta} variant={outline ? "primary" : "inverted"} arrow />
                {props.secondaryCta ? (
                  <CtaLink {...props.secondaryCta} variant={outline ? "secondary" : "ghostOnPrimary"} />
                ) : null}
              </div>
            </div>
          </div>
        </MotionItem>
      </Container>
    </MotionSection>
  );
}
