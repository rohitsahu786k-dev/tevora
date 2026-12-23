"use client";

import { PrimaryButton } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
import { useState, type FormEvent } from "react";

import { submitQuickEnquiry } from "@/app/contact/actions";

export function QuickContactForm({
  productName,
  enquiryType: initialEnquiryType,
}: {
  productName?: string;
  enquiryType?: string;
} = {}) {
  const review = initialEnquiryType === "Client review";
  const [status, setStatus] = useState("");

  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    data.set("product", productName ?? "");
    setPending(true);
    setFailed(false);
    setStatus("");
    try {
      const result = await submitQuickEnquiry(data);
      setFailed(!result.ok);
      if (result.ok) {
        form.reset();
        window.location.replace("/thank-you");
      } else setStatus(result.message);
    } catch {
      setFailed(true);
      setStatus("Please try again or contact marketing@onepws.com.");
    } finally {
      setPending(false);
    }
  }

  const inputClass =
    "border-line bg-canvas/55 focus:border-accent mt-2 min-h-12 w-full rounded-[9px] border px-3.5 text-sm outline-none transition-colors";

  return (
    <form onSubmit={handleSubmit} className="mt-7">
      <input
        name="website"
        type="text"
        hidden
        tabIndex={-1}
        autoComplete="off"
      />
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
              <option value="Product enquiry">Product enquiry</option>
              <option value="Project consultation">Project consultation</option>
              <option value="Custom furniture requirements">
                Custom furniture requirements
              </option>
              <option value="Dealer or partnership enquiry">
                Dealer or partnership enquiry
              </option>
              <option value="Marketing and media">Marketing and media</option>
              <option value="Other">Other</option>
            </select>
          </label>
        )}
        <label className="text-xs font-semibold sm:col-span-2">
          {review ? "Your review" : "Project details"} *
          <textarea
            className={`${inputClass} min-h-28 resize-y py-3`}
            name="message"
            maxLength={5000}
            placeholder={
              review
                ? "Which product did you use and how did it work for your team?"
                : "Tell us about your space, requirements or project..."
            }
            required
          />
        </label>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <PrimaryButton type="submit" disabled={pending}>
          {pending ? "Sending..." : review ? "Submit review" : "Send enquiry"}{" "}
          <ArrowUpRight aria-hidden className="size-4" />
        </PrimaryButton>
      </div>
      <p
        className={
          (failed ? "text-red-700" : "text-success") + " mt-3 min-h-5 text-sm"
        }
        role="status"
        aria-live="polite"
      >
        {status}
      </p>
    </form>
  );
}
