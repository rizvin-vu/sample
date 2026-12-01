import { ArrowUpRight } from "lucide-react";
import { MotionItem, MotionSection } from "@/components/engine/MotionSection";
import { SectionIcon } from "@/components/engine/icons";
import type { SectionComponentProps } from "@/components/engine/types";
import type { SectionPropsOf } from "@/types/template";
import { Container, SectionHeader, SectionImage, cn, sectionPadding } from "./shared";

type BentoItem = SectionPropsOf<"BENTO_FEATURE_GRID">["items"][number];

const sizeClasses: Record<BentoItem["size"], string> = {
  sm: "",
  md: "sm:col-span-2",
  lg: "sm:col-span-2 lg:row-span-2",
};

function BentoCard({ item }: { item: BentoItem }) {
  const content = (
    <>
      {item.image ? (
        <SectionImage
          src={item.image.src}
          alt={item.image.alt}
          className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105"
        />
      ) : null}
      {item.image ? (
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent" />
      ) : null}
      <div className={cn("relative flex h-full flex-col", item.image ? "justify-end text-white" : "justify-between")}>
        {item.icon && !item.image ? (
          <span className="inline-flex size-11 items-center justify-center rounded-site bg-primary/10 text-primary">
            <SectionIcon name={item.icon} className="size-5" />
          </span>
        ) : null}
        <div className={cn(!item.image && item.icon && "mt-8")}>
          <h3 className="flex items-start justify-between gap-3 font-display text-lg font-semibold sm:text-xl">
            {item.title}
            {item.href ? (
              <ArrowUpRight
                aria-hidden="true"
                className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            ) : null}
          </h3>
          {item.description ? (
            <p className={cn("mt-2 text-sm leading-relaxed", item.image ? "text-white/80" : "text-muted")}>
              {item.description}
            </p>
          ) : null}
        </div>
      </div>
    </>
  );

  const cardClass =
    "group relative block h-full min-h-48 overflow-hidden rounded-site border border-border bg-surface p-6 transition duration-300 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-xl";

  if (item.href) {
    const external = /^https?:\/\//i.test(item.href);
    return (
      <a
        href={item.href}
        className={cardClass}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }
  return <div className={cardClass}>{content}</div>;
}

export function BentoFeatureGrid({ sectionId, props }: SectionComponentProps<"BENTO_FEATURE_GRID">) {
  return (
    <MotionSection id={sectionId} className={sectionPadding}>
      <Container>
        <SectionHeader eyebrow={props.eyebrow} heading={props.heading} subheading={props.subheading} />
        <div className="mt-12 grid auto-rows-[minmax(12rem,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {props.items.map((item) => (
            <MotionItem key={item.title} className={sizeClasses[item.size]}>
              <BentoCard item={item} />
            </MotionItem>
          ))}
        </div>
      </Container>
    </MotionSection>
  );
}
