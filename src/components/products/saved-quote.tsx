"use client";
import { Bookmark, CheckCircle2, Minus, Plus, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/products/pricing";
import type { QuoteItem } from "@/lib/products/quote-items";
import { HeroStudioImage } from "@/components/layout/inner-page-hero";
import Image from "next/image";
import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { requestCatalogueQuote } from "@/app/products/quote-action";
import {
  SecondaryButton,
  ButtonControl,
  PrimaryButton,
} from "@/components/ui/button";
import { TextArea, TextField } from "@/components/forms/controls";
import { routes } from "@/lib/routes";
import { brandSettings } from "@/config/brand";
import { useSaved, setQuantity } from "./saved";
const actionClass =
  "grid size-11 place-items-center hover:bg-accent-light disabled:opacity-30 disabled:hover:bg-transparent";
export function QuoteForm({
  directory,
  online,
}: {
  online: boolean;
  directory: Record<string, QuoteItem>;
}) {
  const { basket, saved } = useSaved();
  const items = saved.map((slug) => ({
    product: {
      slug,
      title: directory[slug]?.title ?? slug,
      price: directory[slug]?.price,
      src: directory[slug]?.src,
      style: directory[slug]?.style,
      crop: directory[slug]?.crop,
    },
    quantity: basket[slug],
  }));
  const [draft, setDraft] = useState("");
  const lines = items
    .map(
      ({ product, quantity }) =>
        quantity + " x " + product.title + " (" + product.slug + ")",
    )
    .join("\n");
  const [pending, run] = useTransition();
  const [result, setResult] =
    useState<Awaited<ReturnType<typeof requestCatalogueQuote>>>();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setDraft(
      ["name", "company", "email", "details"]
        .map((k) => fields.get(k))
        .join("\n"),
    );
    if (!online) {
      setResult({
        error:
          "Your email draft is ready. Open it and send it to complete your enquiry.",
      });
      return;
    }
    run(async () => {
      try {
        const response = await requestCatalogueQuote(
          items.map(({ product, quantity }) => ({
            slug: product.slug,
            quantity,
          })),
          fields,
        );
        setResult(response);
      } catch {
        setResult({ error: "Quote delivery failed. Please try again." });
      }
    });
  }
  const units = items.reduce((sum, item) => sum + item.quantity, 0);
  if (result?.reference)
    return (
      <div
        role="status"
        className="border-line rounded-2xl border bg-white p-8"
      >
        <CheckCircle2 aria-hidden className="text-accent mb-4 size-8" />
        <h2 className="type-h4">Quote request sent</h2>
        <p className="text-ink-muted mt-2 break-words">
          Your reference is {result.reference}. Your items are still saved.
        </p>
        <SecondaryButton
          className="mt-5"
          type="button"
          onClick={() => setResult(undefined)}
        >
          Back to saved items
        </SecondaryButton>
      </div>
    );
  if (!items.length)
    return (
      <div className="border-line grid justify-items-center rounded-2xl border bg-white px-5 py-20 text-center">
        <Bookmark aria-hidden className="text-accent mb-5 size-9" />
        <h2 className="type-h4">Your list is empty</h2>
        <p className="text-ink-muted mt-2 mb-6">
          Select Save on a product or accessory to add it here.
        </p>
        <PrimaryButton asChild>
          <Link href={routes.products}>Explore products</Link>
        </PrimaryButton>
      </div>
    );
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,35%)] xl:gap-[4vw]">
      <section aria-labelledby="selection-title" className="min-w-0">
        <div className="border-graphite flex flex-wrap items-center justify-between gap-3 border-b pb-5">
          <h2 id="selection-title" className="type-h4">
            Your selection
          </h2>
          <span
            aria-live="polite"
            className="bg-accent-light text-brand-900 rounded-full px-4 py-2 text-sm font-semibold tabular-nums"
          >
            {items.length} {items.length === 1 ? "item" : "items"} &middot;{" "}
            {units} {units === 1 ? "unit" : "units"}
          </span>
        </div>
        <ul className="divide-line border-line divide-y border-b">
          {items.map(({ product, quantity }) => {
            const accessory = product.slug.startsWith("accessory:");
            return (
              <li
                key={product.slug}
                className="grid items-center gap-4 py-5 sm:grid-cols-[minmax(0,1fr)_auto] md:py-6"
              >
                <Link
                  className="group flex min-w-0 items-center gap-4 xl:gap-7"
                  href={
                    accessory
                      ? {
                          pathname: routes.accessory(
                            product.slug.split(":")[1],
                          ),
                          query: product.style
                            ? { style: product.style }
                            : undefined,
                        }
                      : routes.product(product.slug)
                  }
                >
                  <span className="grid aspect-[5/4] w-24 shrink-0 place-items-center overflow-hidden rounded-xl border border-black/5 bg-white md:w-32 xl:w-40">
                    {product.src && product.crop ? (
                      <HeroStudioImage
                        thumbnail
                        src={product.src}
                        alt=""
                        crop={product.crop}
                      />
                    ) : product.src ? (
                      <Image
                        width={320}
                        height={256}
                        className="h-full w-full object-contain p-1.5 transition-transform group-hover:scale-105"
                        src={product.src}
                        alt=""
                      />
                    ) : (
                      <Bookmark aria-hidden className="text-ink-muted size-6" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="text-accent block text-xs font-semibold tracking-widest uppercase">
                      {accessory ? "Accessory" : "Product"}
                    </span>
                    <span className="group-hover:text-accent mt-1 block text-lg font-semibold tracking-tight [overflow-wrap:anywhere] xl:text-xl">
                      {product.title}
                    </span>
                    {!accessory && (
                      <span className="text-ink-muted mt-1 block text-sm">
                        {formatPrice(product.price)}
                        {product.price && " per unit"}
                      </span>
                    )}
                  </span>
                </Link>
                <div className="flex items-center justify-between gap-3 xl:gap-8">
                  <div className="border-line focus-within:border-accent inline-flex items-center overflow-hidden rounded-lg border bg-white">
                    <ButtonControl
                      type="button"
                      disabled={pending || quantity <= 1}
                      aria-label={`Decrease quantity of ${product.title}`}
                      className={actionClass}
                      onClick={() => setQuantity(product.slug, quantity - 1)}
                    >
                      <Minus aria-hidden className="size-4" />
                    </ButtonControl>
                    <input
                      key={quantity}
                      type="number"
                      min={1}
                      max={999}
                      disabled={pending}
                      className="border-line min-h-11 w-12 [appearance:textfield] border-x text-center font-semibold tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      aria-label={"Quantity for " + product.title}
                      defaultValue={quantity}
                      onBlur={(e) => {
                        const n = e.currentTarget.valueAsNumber;
                        if (Number.isInteger(n) && n >= 1 && n <= 999)
                          setQuantity(product.slug, n);
                        else e.currentTarget.value = String(quantity);
                      }}
                    />
                    <ButtonControl
                      type="button"
                      disabled={pending || quantity >= 999}
                      aria-label={`Increase quantity of ${product.title}`}
                      className={actionClass}
                      onClick={() => setQuantity(product.slug, quantity + 1)}
                    >
                      <Plus aria-hidden className="size-4" />
                    </ButtonControl>
                  </div>
                  <ButtonControl
                    type="button"
                    disabled={pending}
                    aria-label={"Remove " + product.title}
                    title="Remove"
                    className="text-ink-muted inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg text-sm hover:bg-red-50 hover:text-red-800"
                    onClick={() => setQuantity(product.slug, 0)}
                  >
                    <Trash2 className="size-4" aria-hidden />
                    <span className="sm:hidden xl:inline">Remove</span>
                  </ButtonControl>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="text-ink-muted mt-5 flex items-center gap-2 text-sm">
          <Bookmark aria-hidden className="text-accent size-4 shrink-0" />
          Your list is saved in this browser.
        </p>
      </section>
      <section
        aria-labelledby="quote-heading"
        className="border-line min-w-0 rounded-2xl border bg-white p-5 sm:p-8 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto xl:p-10"
      >
        <h2 id="quote-heading" className="type-h4">
          Request a quote
        </h2>
        <p className="text-ink-muted mt-2 text-sm leading-relaxed">
          {online
            ? "Enter your details to request pricing for your selection."
            : "Prepare your request here, then send it from your email app."}
        </p>
        <form
          onChange={() => setResult(undefined)}
          onSubmit={submit}
          className="[&_input]:bg-canvas/50 [&_textarea]:bg-canvas/50 mt-6 grid min-w-0 gap-5 [&_input]:rounded-lg [&_textarea]:min-h-28 [&_textarea]:rounded-lg"
        >
          <TextField
            label="Name"
            name="name"
            minLength={2}
            required
            maxLength={100}
            autoComplete="name"
          />
          <TextField
            label="Work email"
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
          />
          <TextField
            label="Company"
            name="company"
            minLength={2}
            required
            maxLength={150}
            autoComplete="organization"
          />
          <div className="min-w-0 break-words">
            <TextArea
              label="Project details (optional)"
              name="details"
              maxLength={2000}
            />
          </div>
          <div hidden>
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
              defaultValue=""
            />
          </div>
          <div className="min-w-0 break-words">
            <PrimaryButton
              className="w-full rounded-lg"
              arrow
              disabled={pending}
              type="submit"
            >
              {pending
                ? "Sending…"
                : online
                  ? "Request project quotation"
                  : "Prepare email enquiry"}
            </PrimaryButton>
          </div>
          {result?.error && (
            <div
              role={online ? "alert" : "status"}
              className="min-w-0 break-words"
            >
              {result.error}{" "}
              <a
                className="text-accent underline"
                href={
                  "mailto:" +
                  brandSettings.contactDetails.email +
                  "?subject=Project%20quotation&body=" +
                  encodeURIComponent(draft + "\n\n" + lines)
                }
              >
                Open email with my list
              </a>
              <details className="mt-3">
                <summary>Copy list for an enquiry</summary>
                <pre className="whitespace-pre-wrap">
                  {draft}
                  {"\n\n"}
                  {lines}
                </pre>
              </details>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
