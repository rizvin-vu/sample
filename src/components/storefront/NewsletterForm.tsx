"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";
import { mailtoLink } from "@/lib/contact-links";

const emailSchema = z.email();

/** Hands the signup to the merchant's inbox (no list provider is connected yet). */
export function NewsletterForm({ businessEmail, buttonClassName }: { businessEmail: string; buttonClassName: string }) {
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!emailSchema.safeParse(value).success) {
      setError("Enter a valid email address");
      return;
    }
    setError(null);
    window.location.href = mailtoLink(businessEmail, "Newsletter signup", `Please add ${value} to your newsletter.`);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4">
      <div className="flex gap-2">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className="min-w-0 flex-1 rounded-site border border-border bg-bg px-4 py-2.5 text-sm text-fg outline-none placeholder:text-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/25"
        />
        <button type="submit" className={buttonClassName}>
          Join
        </button>
      </div>
      {error ? <p className="mt-2 text-xs text-secondary">{error}</p> : null}
    </form>
  );
}
