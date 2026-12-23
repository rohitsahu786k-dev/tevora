"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { sendPartnerEnquiry } from "@/app/partners/enquiry-action";
import { TextArea, TextField } from "@/components/forms/controls";
import { PrimaryButton } from "@/components/ui/button";
import { opportunities } from "@/content/partner-network";

export function PartnerEnquiryForm() {
  const type = useSearchParams().get("type");
  const requested = opportunities.find(([id]) => id === type)?.[0] ?? null;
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
    if (pending) return;
    if (!categories.length) {
      setResult({ error: "Select at least one partnership interest." });
      event.currentTarget
        .querySelector<HTMLInputElement>('input[name="categories"]')
        ?.focus();
      return;
    }
    const data = new FormData(event.currentTarget);
    setResult(undefined);
    startTransition(async () => {
      try {
        const response = await sendPartnerEnquiry(data);
        if (response.sent) window.location.replace("/thank-you");
        else setResult(response);
      } catch {
        setResult({
          error: "We couldn’t send your enquiry. Please try again.",
        });
      }
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-5" aria-label="Partner enquiry">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Full name *"
          name="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={100}
          className="mt-1.5 min-h-11 rounded-lg"
        />
        <TextField
          label="Work email *"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          className="mt-1.5 min-h-11 rounded-lg"
        />
        <TextField
          label="Company name *"
          name="company"
          autoComplete="organization"
          required
          minLength={2}
          maxLength={150}
          className="mt-1.5 min-h-11 rounded-lg"
        />
        <TextField
          label="City and country *"
          name="location"
          required
          minLength={2}
          maxLength={120}
          className="mt-1.5 min-h-11 rounded-lg"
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
      <details className="group border-line border-y py-3">
        <summary className="text-accent cursor-pointer text-sm font-semibold">
          Add a phone number or message{" "}
          <span className="text-ink-muted font-normal">(optional)</span>
        </summary>
        <div className="mt-4 grid gap-4">
          <TextField
            label="Phone (optional)"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={40}
            className="rounded-lg"
          />
          <TextArea
            label="Tell us about your business (optional)"
            name="message"
            maxLength={1200}
            rows={3}
            className="min-h-24 rounded-lg"
          />
        </div>
      </details>
      <div hidden>
        <input
          name="website"
          defaultValue=""
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/legal/privacy-policy"
          className="text-ink-muted text-sm underline underline-offset-4"
        >
          Privacy policy
        </Link>
        <PrimaryButton
          className="rounded-lg max-sm:w-full"
          type="submit"
          disabled={pending}
        >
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
