"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MotionSection } from "@/components/engine/MotionSection";
import type { SectionComponentProps } from "@/components/engine/types";
import { AddToCartButton } from "@/components/storefront/AddToCartButton";
import { discountPercent, formatPaise } from "@/lib/money";
import type { DemoProduct } from "@/types/template";
import { Container, SectionHeader, SectionImage, buttonStyles, cn, sectionPadding } from "./shared";

const columnClasses = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
} as const;

const ALL = "All";

function ProductCard({ product, ctaLabel }: { product: DemoProduct; ctaLabel: string }) {
  const discount = discountPercent(product.pricePaise, product.compareAtPricePaise);

  return (
    <article className="group flex h-full flex-col">
      <div className="relative overflow-hidden rounded-site border border-border bg-surface">
        <SectionImage
          src={product.image.src}
          alt={product.image.alt || product.title}
          className={cn(
            "aspect-4/5 w-full object-cover transition duration-700 group-hover:scale-105",
            product.hoverImage && "group-hover:opacity-0",
          )}
        />
        {product.hoverImage ? (
          <SectionImage
            src={product.hoverImage.src}
            alt=""
            className="absolute inset-0 aspect-4/5 w-full object-cover opacity-0 transition duration-700 group-hover:opacity-100"
          />
        ) : null}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.badge ? (
            <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-on-primary">
              {product.badge}
            </span>
          ) : null}
          {discount ? (
            <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-on-secondary">
              -{discount}%
            </span>
          ) : null}
        </div>
      </div>
      <div className="mt-4 flex flex-1 flex-col">
        {product.category ? (
          <p className="text-[11px] font-medium tracking-[0.18em] text-muted uppercase">{product.category}</p>
        ) : null}
        <h3 className="mt-1 line-clamp-2 font-display text-base font-semibold sm:text-lg">{product.title}</h3>
        <p className="mt-2 flex items-baseline gap-2">
          <span className="font-semibold">{formatPaise(product.pricePaise)}</span>
          {discount ? (
            <span className="text-sm text-muted line-through">{formatPaise(product.compareAtPricePaise!)}</span>
          ) : null}
        </p>
        <AddToCartButton
          productId={product.id}
          label={ctaLabel}
          className={cn(buttonStyles.secondary, "mt-4 w-full px-4 py-2.5 hover:bg-primary hover:text-on-primary")}
        />
      </div>
    </article>
  );
}

export function ProductGridInteractive({ sectionId, props, context }: SectionComponentProps<"PRODUCT_GRID_INTERACTIVE">) {
  const products = context.products && context.products.length > 0 ? context.products : props.demoProducts;
  const [active, setActive] = useState(ALL);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter((c): c is string => Boolean(c)));
    return [ALL, ...set];
  }, [products]);

  const visible = active === ALL ? products : products.filter((p) => p.category === active);

  return (
    <MotionSection id={sectionId} className={sectionPadding}>
      <Container>
        <SectionHeader eyebrow={props.eyebrow} heading={props.heading} subheading={props.subheading} />

        {props.showCategoryFilter && categories.length > 2 ? (
          <div role="tablist" aria-label="Filter products" className="mt-10 flex flex-wrap justify-center gap-2">
            {categories.map((category) => {
              const selected = category === active;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActive(category)}
                  className={cn(
                    "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
                    selected ? "text-on-primary" : "text-muted hover:text-fg",
                  )}
                >
                  {selected ? (
                    <motion.span
                      layoutId={`${sectionId}-filter-pill`}
                      className="absolute inset-0 rounded-full bg-primary"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  ) : null}
                  <span className="relative">{category}</span>
                </button>
              );
            })}
          </div>
        ) : null}

        {products.length === 0 ? (
          <p className="mt-12 text-center text-muted">New products are on their way. Check back soon.</p>
        ) : (
          <motion.ul layout className={cn("mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6", columnClasses[props.columns])}>
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((product) => (
                <motion.li
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                >
                  <ProductCard product={product} ctaLabel={props.ctaLabel} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </Container>
    </MotionSection>
  );
}
