import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { MotionItem, MotionSection } from "@/components/engine/MotionSection";
import type { SectionComponentProps } from "@/components/engine/types";
import { InquiryForm } from "@/components/storefront/InquiryForm";
import { mailtoLink, telLink, whatsappLink } from "@/lib/contact-links";
import { Container, SectionHeader, buttonStyles, cn, sectionPadding } from "./shared";

export function ContactInquiryForm({ sectionId, props, context }: SectionComponentProps<"CONTACT_INQUIRY_FORM">) {
  const { business } = context;

  const details = [
    business.phone ? { icon: Phone, label: business.phone, href: telLink(business.phone) } : null,
    business.whatsapp ? { icon: MessageCircle, label: "Chat on WhatsApp", href: whatsappLink(business.whatsapp) } : null,
    business.email ? { icon: Mail, label: business.email, href: mailtoLink(business.email) } : null,
    business.address ? { icon: MapPin, label: business.address, href: undefined } : null,
  ].filter((d) => d !== null);

  return (
    <MotionSection id={sectionId} className={sectionPadding}>
      <Container className="grid gap-12 lg:grid-cols-5 lg:gap-16">
        <div className="lg:col-span-2">
          <SectionHeader eyebrow={props.eyebrow} heading={props.heading} subheading={props.subheading} align="left" />
          {props.showContactDetails && details.length > 0 ? (
            <MotionItem>
              <ul className="mt-10 space-y-4">
                {details.map(({ icon: Icon, label, href }) => (
                  <li key={label} className="flex items-start gap-3 text-sm">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    {href ? (
                      <a href={href} className="pt-2 font-medium hover:text-primary">
                        {label}
                      </a>
                    ) : (
                      <span className="pt-2 text-muted">{label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </MotionItem>
          ) : null}
          {props.hours.length > 0 ? (
            <MotionItem>
              <div className="mt-8 rounded-site border border-border bg-surface p-5">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Clock aria-hidden="true" className="size-4 text-primary" /> Opening hours
                </p>
                <dl className="mt-3 space-y-1.5 text-sm">
                  {props.hours.map((h) => (
                    <div key={h.day} className="flex justify-between gap-4">
                      <dt className="text-muted">{h.day}</dt>
                      <dd className="font-medium">{h.time}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </MotionItem>
          ) : null}
        </div>

        <MotionItem className="lg:col-span-3">
          <div className="rounded-site border border-border bg-surface p-6 shadow-sm sm:p-8">
            <InquiryForm
              businessName={business.name}
              channel={props.channel}
              whatsapp={business.whatsapp}
              email={business.email}
              submitLabel={props.submitLabel}
              buttonClassName={cn(buttonStyles.primary, "w-full disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto")}
            />
          </div>
        </MotionItem>
      </Container>
    </MotionSection>
  );
}
