import { Check } from "lucide-react";
import { MotionItem, MotionSection } from "@/components/engine/MotionSection";
import type { SectionComponentProps } from "@/components/engine/types";
import { AddToCartButton } from "@/components/storefront/AddToCartButton";
import { DropCountdown } from "@/components/storefront/DropCountdown";
import { discountPercent, formatPaise } from "@/lib/money";
import { Container, SectionImage, buttonStyles, cn, sectionPadding } from "./shared";

export function ProductFeaturedDrop({ sectionId, props }: SectionComponentProps<"PRODUCT_FEATURED_DROP">) {
  const { product } = props;
  const discount = discountPercent(product.pricePaise, product.compareAtPricePaise);

  return (
    <MotionSection id={sectionId} className={cn(sectionPadding, "overflow-hidden")}>
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <MotionItem className="relative">
          <div
            aria-hidden="true"
            className="absolute inset-6 -z-10 rounded-full bg-linear-to-tr from-primary/40 to-secondary/40 blur-3xl"
          />
          <div className="relative overflow-hidden rounded-site border border-border bg-surface">
            <SectionImage
              src={product.image.src}
              alt={product.image.alt || product.title}
              className="aspect-square w-full object-cover"
            />
            {product.badge ? (
              <span className="absolute top-4 left-4 rounded-full bg-primary px-3 py-1 text-xs font-bold tracking-wide text-on-primary uppercase">
                {product.badge}
              </span>
            ) : null}
          </div>
        </MotionItem>

        <div>
          {props.eyebrow ? (
            <MotionItem>
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.25em] text-primary uppercase">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75 motion-reduce:animate-none" />
                  <span className="relative inline-flex size-2 rounded-full bg-primary" />
                </span>
                {props.eyebrow}
              </p>
            </MotionItem>
          ) : null}
          <MotionItem>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              {props.heading}
            </h2>
          </MotionItem>
          {props.subheading ? (
            <MotionItem>
              <p className="mt-5 text-lg leading-relaxed text-pretty text-muted">{props.subheading}</p>
            </MotionItem>
          ) : null}
          <MotionItem className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-3xl font-semibold">{formatPaise(product.pricePaise)}</span>
            {discount ? (
              <>
                <span className="text-lg text-muted line-through">{formatPaise(product.compareAtPricePaise!)}</span>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-on-secondary">
                  Save {discount}%
                </span>
              </>
            ) : null}
          </MotionItem>
          {props.highlights.length > 0 ? (
            <MotionItem>
              <ul className="mt-6 space-y-2.5">
                {props.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 text-sm">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                      <Check aria-hidden="true" className="size-3.5" />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            </MotionItem>
          ) : null}
          {props.dropEndsAt ? (
            <MotionItem className="mt-8">
              <DropCountdown endsAt={props.dropEndsAt} />
            </MotionItem>
          ) : null}
          <MotionItem className="mt-8">
            <AddToCartButton
              productId={product.id}
              label={props.ctaLabel}
              className={cn(buttonStyles.primary, "w-full px-8 py-4 text-base sm:w-auto")}
            />
          </MotionItem>
        </div>
      </Container>
    </MotionSection>
  );
}
