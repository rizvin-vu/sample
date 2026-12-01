import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { MotionItem } from "@/components/engine/MotionSection";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)}>{children}</div>;
}

export const sectionPadding = "py-16 sm:py-24";

interface SectionHeaderProps {
  eyebrow?: string;
  heading: string;
  subheading?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeader({ eyebrow, heading, subheading, align = "center", className }: SectionHeaderProps) {
  const centered = align === "center";
  return (
    <div className={cn("max-w-2xl", centered && "mx-auto text-center", className)}>
      {eyebrow ? (
        <MotionItem>
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-primary uppercase">{eyebrow}</p>
        </MotionItem>
      ) : null}
      <MotionItem>
        <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {heading}
        </h2>
      </MotionItem>
      {subheading ? (
        <MotionItem>
          <p className="mt-4 text-base leading-relaxed text-pretty text-muted sm:text-lg">{subheading}</p>
        </MotionItem>
      ) : null}
    </div>
  );
}

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-site px-6 py-3 text-sm font-semibold transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98]";

export const buttonStyles = {
  primary: cn(buttonBase, "bg-primary text-on-primary shadow-sm hover:opacity-90"),
  secondary: cn(buttonBase, "border border-border bg-surface text-fg hover:border-primary hover:text-primary"),
  inverted: cn(buttonBase, "bg-on-primary text-primary hover:opacity-90"),
  ghostOnPrimary: cn(buttonBase, "border border-on-primary/40 text-on-primary hover:bg-on-primary/10"),
} as const;

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

export function CtaLink({
  href,
  label,
  variant = "primary",
  arrow = false,
  className,
}: {
  href: string;
  label: string;
  variant?: keyof typeof buttonStyles;
  arrow?: boolean;
  className?: string;
}) {
  const external = isExternal(href);
  return (
    <a
      href={href}
      className={cn(buttonStyles[variant], "group", className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {label}
      {arrow ? (
        <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
      ) : null}
    </a>
  );
}

/**
 * Merchant/AI-provided images can come from any host (R2 uploads, Unsplash, ...),
 * so a plain <img> is used instead of next/image's host allowlist.
 */
export function SectionImage({
  src,
  alt,
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
    />
  );
}
