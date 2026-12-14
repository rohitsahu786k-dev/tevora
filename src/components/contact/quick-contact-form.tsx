"use client";

import { ArrowUpRight } from "lucide-react";
import { useState, type FormEvent } from "react";

const contactEmail = "marketing@onesapce.com";

export function QuickContactForm({
  productName,
  enquiryType: initialEnquiryType,
}: {
  productName?: string;
  enquiryType?: string;
} = {}) {
  const [status, setStatus] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const enquiryType = String(
      data.get("interest") ?? initialEnquiryType ?? "Project enquiry",
    );
    const body = [
      `Name: ${data.get("name") ?? ""}`,
      `Email: ${data.get("email") ?? ""}`,
      `Company: ${data.get("company") ?? ""}`,
      `Phone: ${data.get("phone") ?? ""}`,
      `Enquiry type: ${enquiryType}`,
      ...(productName ? [`Product: ${productName}`] : []),
      "",
      "Project details:",
      String(data.get("message") ?? ""),
    ].join("\n");

    setStatus(
      "Your email application should open. Send the prepared message to complete your enquiry.",
    );
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(`ONESPACE enquiry: ${enquiryType}`)}&body=${encodeURIComponent(body)}`;
  }

  const inputClass =
    "border-line bg-canvas/55 focus:border-accent mt-2 min-h-12 w-full rounded-[9px] border px-3.5 text-sm outline-none transition-colors";

  return (
    <form onSubmit={handleSubmit} className="mt-7">
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <label className="text-xs font-semibold">
          Full name *
          <input
            className={inputClass}
            name="name"
            autoComplete="name"
            placeholder="Your name"
            required
          />
        </label>
        <label className="text-xs font-semibold">
          Work email *
          <input
            className={inputClass}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
          />
        </label>
        <label className="text-xs font-semibold">
          Company name
          <input
            className={inputClass}
            name="company"
            autoComplete="organization"
            placeholder="Organisation name"
          />
        </label>
        <label className="text-xs font-semibold">
          Phone number
          <input
            className={inputClass}
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91"
          />
        </label>
        {initialEnquiryType ? (
          <input type="hidden" name="interest" value={initialEnquiryType} />
        ) : (
          <label className="text-xs font-semibold sm:col-span-2">
            I&apos;m interested in *
            <select
              className={inputClass}
              name="interest"
              defaultValue=""
              required
            >
              <option value="" disabled>
                Select enquiry type
              </option>
              <option>Product enquiry</option>
              <option>Project consultation</option>
              <option>Custom furniture requirements</option>
              <option>Dealer or partnership enquiry</option>
              <option>Marketing and media</option>
              <option>Other</option>
            </select>
          </label>
        )}
        <label className="text-xs font-semibold sm:col-span-2">
          Project details *
          <textarea
            className={`${inputClass} min-h-28 resize-y py-3`}
            name="message"
            placeholder="Tell us about your space, requirements or project..."
            required
          />
        </label>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="bg-accent hover:bg-brand-strong inline-flex min-h-12 items-center gap-8 rounded-lg px-5 text-sm font-bold text-white transition-colors"
        >
          Send enquiry <ArrowUpRight aria-hidden className="size-4" />
        </button>
        <span className="type-caption text-ink-muted max-w-56">
          Opens your email application with your enquiry details.
        </span>
      </div>
      <p
        className="text-success mt-3 min-h-5 text-xs"
        role="status"
        aria-live="polite"
      >
        {status}
      </p>
    </form>
  );
}
