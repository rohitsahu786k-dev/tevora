"use client";

import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { sendPartnerEnquiry } from "@/app/partners/enquiry-action";
import { TextArea, TextField } from "@/components/forms/controls";
import { PrimaryButton } from "@/components/ui/button";
import { opportunities } from "@/content/partner-network";

export function PartnerEnquiryForm() {
  const requested = useSearchParams().get("type");
  const [selection, setSelection] = useState<{
    requested: string | null;
    ids: string[];
  }>();
  const categories =
    selection?.requested === requested
      ? selection.ids
      : requested
        ? [requested]
        : [];
  const [pending, startTransition] = useTransition();
  const [result, setResult] =
    useState<Awaited<ReturnType<typeof sendPartnerEnquiry>>>();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult(undefined);
    startTransition(async () => {
      try {
        setResult(await sendPartnerEnquiry(data));
      } catch {
        setResult({
          error: "We couldn’t send your enquiry. Please try again.",
        });
      }
    });
  }

  if (result?.sent)
    return (
      <p
        role="status"
        className="bg-accent-light flex items-center gap-3 rounded-xl p-6"
      >
        <CheckCircle2 aria-hidden className="text-accent size-5 shrink-0" />{" "}
        Your enquiry was sent. Our team will review your details and get in
        touch.
      </p>
    );

  return (
    <form onSubmit={submit} className="grid gap-6" aria-label="Partner enquiry">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Full name *"
          name="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={100}
          className="rounded-lg"
        />
        <TextField
          label="Work email *"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          className="rounded-lg"
        />
        <TextField
          label="Company name *"
          name="company"
          autoComplete="organization"
          required
          minLength={2}
          maxLength={150}
          className="rounded-lg"
        />
        <TextField
          label="City and country *"
          name="location"
          required
          minLength={2}
          maxLength={120}
          className="rounded-lg"
        />
        <TextField
          label="Phone (optional)"
          name="phone"
          type="tel"
          autoComplete="tel"
          maxLength={40}
          className="rounded-lg"
        />
      </div>
      <fieldset className="min-w-0">
        <legend className="type-spec-label">Partnership interests *</legend>
        <p className="type-body-sm text-ink-muted mt-1">
          Select all that apply.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {opportunities.map(([id, label]) => (
            <label
              key={id}
              className="border-line has-checked:border-accent has-checked:bg-accent-light flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm"
            >
              <input
                type="checkbox"
                name="categories"
                value={id}
                className="accent-accent size-4 shrink-0"
                checked={categories.includes(id)}
                onChange={(event) =>
                  setSelection({
                    requested,
                    ids: event.target.checked
                      ? [...categories, id]
                      : categories.filter((item) => item !== id),
                  })
                }
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <TextArea
        label="Tell us about your business (optional)"
        name="message"
        maxLength={1200}
        rows={3}
        className="min-h-24 rounded-lg"
      />
      <div hidden>
        <input
          name="website"
          defaultValue=""
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <PrimaryButton type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send partner enquiry"}{" "}
          <ArrowUpRight aria-hidden className="size-4" />
        </PrimaryButton>
        {result?.emailDraft && (
          <a
            className="text-accent text-sm font-semibold underline"
            href={result.emailDraft}
          >
            Open email to send your enquiry
          </a>
        )}
      </div>
      {result?.error && (
        <p role="alert" className="text-error text-sm">
          {result.error}
        </p>
      )}
      {result?.emailDraft && (
        <p role="status" className="text-ink-muted text-sm">
          Online delivery is unavailable. Use the email link to send your
          completed enquiry.
        </p>
      )}
    </form>
  );
}
