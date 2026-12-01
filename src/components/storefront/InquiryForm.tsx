"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { z } from "zod";
import { mailtoLink, whatsappLink } from "@/lib/contact-links";

const inquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  contact: z.string().trim().min(5, "Add a phone number or email").max(120),
  message: z.string().trim().min(5, "Tell us a little more").max(1000),
});

type Field = keyof z.infer<typeof inquirySchema>;

const inputClass =
  "w-full rounded-site border border-border bg-bg px-4 py-3 text-sm text-fg placeholder:text-muted/70 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/25";

/**
 * No backend round-trip: the inquiry is handed to the merchant's WhatsApp or mail client.
 */
export function InquiryForm({
  businessName,
  channel,
  whatsapp,
  email,
  submitLabel,
  buttonClassName,
}: {
  businessName: string;
  channel: "whatsapp" | "email";
  whatsapp?: string;
  email?: string;
  submitLabel: string;
  buttonClassName: string;
}) {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const target = channel === "whatsapp" ? (whatsapp ? "whatsapp" : email ? "email" : null) : email ? "email" : whatsapp ? "whatsapp" : null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = inquirySchema.safeParse(data);
    if (!parsed.success) {
      const next: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) next[issue.path[0] as Field] ??= issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    const { name, contact, message } = parsed.data;
    const text = `Hi ${businessName}, I'm ${name} (${contact}).\n\n${message}`;
    const href =
      target === "whatsapp" && whatsapp
        ? whatsappLink(whatsapp, text)
        : email
          ? mailtoLink(email, `New inquiry from ${name}`, text)
          : null;
    if (href) window.open(href, "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Name</span>
          <input name="name" autoComplete="name" className={inputClass} placeholder="Your name" aria-invalid={!!errors.name} />
          {errors.name ? <span className="mt-1 block text-xs text-secondary">{errors.name}</span> : null}
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Phone or email</span>
          <input name="contact" autoComplete="email" className={inputClass} placeholder="How can we reach you?" aria-invalid={!!errors.contact} />
          {errors.contact ? <span className="mt-1 block text-xs text-secondary">{errors.contact}</span> : null}
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Message</span>
        <textarea name="message" rows={5} className={inputClass} placeholder="What would you like to know?" aria-invalid={!!errors.message} />
        {errors.message ? <span className="mt-1 block text-xs text-secondary">{errors.message}</span> : null}
      </label>
      <button type="submit" disabled={!target} className={buttonClassName}>
        <Send aria-hidden="true" className="size-4" />
        {submitLabel}
      </button>
      <p className="text-xs text-muted">
        {target === "whatsapp"
          ? "Opens WhatsApp with your message ready to send."
          : target === "email"
            ? "Opens your email app with your message ready to send."
            : "Contact details coming soon."}
      </p>
    </form>
  );
}
