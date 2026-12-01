"use client";

import { useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Quote, Star } from "lucide-react";
import { MotionSection, useAnimationPreset } from "@/components/engine/MotionSection";
import type { SectionComponentProps } from "@/components/engine/types";
import type { SectionPropsOf } from "@/types/template";
import { Container, SectionHeader, SectionImage, cn, sectionPadding } from "./shared";

type Testimonial = SectionPropsOf<"TESTIMONIALS_MARQUEE">["testimonials"][number];

const SECONDS_PER_CARD = { slow: 9, normal: 6, fast: 4 } as const;

const noopSubscribe = () => () => {};

function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <figure className="flex w-[19rem] shrink-0 flex-col rounded-site border border-border bg-surface p-6 shadow-sm sm:w-[22rem]">
      <div className="flex items-center justify-between">
        <Quote aria-hidden="true" className="size-6 text-primary" />
        {t.rating ? (
          <div className="flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                aria-hidden="true"
                className={cn("size-4", i < t.rating! ? "fill-secondary text-secondary" : "text-border")}
              />
            ))}
          </div>
        ) : null}
      </div>
      <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-fg">&ldquo;{t.quote}&rdquo;</blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        {t.avatar ? (
          <SectionImage src={t.avatar.src} alt={t.avatar.alt || t.author} className="size-10 rounded-full object-cover" />
        ) : (
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary/15 font-semibold text-primary">
            {t.author.charAt(0)}
          </span>
        )}
        <div>
          <p className="text-sm font-semibold">{t.author}</p>
          {t.role ? <p className="text-xs text-muted">{t.role}</p> : null}
        </div>
      </figcaption>
    </figure>
  );
}

export function TestimonialsMarquee({ sectionId, props }: SectionComponentProps<"TESTIMONIALS_MARQUEE">) {
  const preset = useAnimationPreset();
  const reduce = useReducedMotion() ?? false;
  // false during SSR and hydration, so the first client render matches the server markup.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const isStatic = mounted && (reduce || preset === "NONE");
  const animate = mounted && !isStatic;
  const duration = Math.max(20, props.testimonials.length * SECONDS_PER_CARD[props.speed]);
  // Two copies of the list so translating by -50% loops seamlessly.
  const track = isStatic ? props.testimonials : [...props.testimonials, ...props.testimonials];

  return (
    <MotionSection id={sectionId} className={cn(sectionPadding, "overflow-hidden")}>
      <Container>
        <SectionHeader eyebrow={props.eyebrow} heading={props.heading} subheading={props.subheading} />
      </Container>
      <div
        className={cn(
          "mt-12",
          isStatic
            ? "overflow-x-auto px-5 pb-4 sm:px-8"
            : "overflow-hidden mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]",
        )}
      >
        <motion.ul
          className="flex w-max gap-5"
          initial={{ x: "0%" }}
          animate={animate ? { x: ["0%", "-50%"] } : { x: "0%" }}
          transition={animate ? { duration, ease: "linear", repeat: Infinity } : { duration: 0 }}
        >
          {track.map((t, i) => (
            <li key={i} aria-hidden={i >= props.testimonials.length ? true : undefined}>
              <TestimonialCard t={t} />
            </li>
          ))}
        </motion.ul>
      </div>
    </MotionSection>
  );
}
