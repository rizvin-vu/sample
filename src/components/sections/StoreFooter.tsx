import { MotionItem, MotionSection } from "@/components/engine/MotionSection";
import type { SectionComponentProps } from "@/components/engine/types";
import { NewsletterForm } from "@/components/storefront/NewsletterForm";
import { mailtoLink, telLink } from "@/lib/contact-links";
import type { SOCIAL_PLATFORMS } from "@/types/template";
import { Container, SectionImage, buttonStyles, cn } from "./shared";

const SOCIAL_LABELS: Record<(typeof SOCIAL_PLATFORMS)[number], string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  whatsapp: "WhatsApp",
};

export function StoreFooter({ sectionId, props, context }: SectionComponentProps<"STORE_FOOTER">) {
  const { business } = context;
  const newsletter = props.showNewsletter && business.email;

  return (
    <MotionSection id={sectionId} className="mt-auto border-t border-border bg-surface" aria-label="Footer">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12">
        <MotionItem className="lg:col-span-4">
          <div className="flex items-center gap-3">
            {business.logoUrl ? (
              <SectionImage src={business.logoUrl} alt="" className="size-9 rounded-site object-cover" />
            ) : (
              <span className="inline-flex size-9 items-center justify-center rounded-site bg-primary font-display font-bold text-on-primary">
                {business.name.charAt(0)}
              </span>
            )}
            <p className="font-display text-lg font-semibold">{business.name}</p>
          </div>
          {props.tagline || business.tagline ? (
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{props.tagline ?? business.tagline}</p>
          ) : null}
          <div className="mt-5 space-y-1 text-sm">
            {business.email ? (
              <a href={mailtoLink(business.email)} className="block text-muted hover:text-primary">
                {business.email}
              </a>
            ) : null}
            {business.phone ? (
              <a href={telLink(business.phone)} className="block text-muted hover:text-primary">
                {business.phone}
              </a>
            ) : null}
          </div>
        </MotionItem>

        {props.columns.map((column) => (
          <MotionItem key={column.title} className="lg:col-span-2">
            <p className="text-sm font-semibold">{column.title}</p>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-sm text-muted transition-colors hover:text-primary">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </MotionItem>
        ))}

        {newsletter ? (
          <MotionItem className={cn("sm:col-span-2", props.columns.length >= 3 ? "lg:col-span-12" : "lg:col-span-4")}>
            <p className="text-sm font-semibold">{props.newsletterHeading ?? "Get updates in your inbox"}</p>
            <NewsletterForm businessEmail={business.email!} buttonClassName={cn(buttonStyles.primary, "px-5 py-2.5")} />
          </MotionItem>
        ) : null}
      </Container>

      <div className="border-t border-border">
        <Container className="flex flex-col gap-4 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {business.name}. All rights reserved.</p>
          {props.socials.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {props.socials.map((s) => (
                <li key={s.platform}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex rounded-full border border-border px-3 py-1 font-medium text-fg transition-colors hover:border-primary hover:text-primary"
                  >
                    {SOCIAL_LABELS[s.platform]}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </Container>
      </div>
    </MotionSection>
  );
}
