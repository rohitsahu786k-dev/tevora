"use client";

import { SaveButton } from "@/components/products/saved";
import { formatPrice, type ProductPrice } from "@/lib/products/pricing";
import Link from "@/components/navigation/page-link";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Expand,
  X,
  Rotate3d,
} from "lucide-react";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import {
  HeroStudioImage,
  InnerPageHero,
} from "@/components/layout/inner-page-hero";
import { QuoteRequestTrigger } from "@/components/products/quote-request-modal";
import {
  SecondaryButton,
  ButtonControl,
  PrimaryButton,
} from "@/components/ui/button";
import { useSelectedModel } from "./variant-store";

type HeroModel = {
  id: string;
  name: string;
  kind: string;
  studio?: string;
  crop?: [number, number, number, number, string?];
};
type HeroStat = { value: string; label: string };

export function ShowcaseHero({
  productSlug,
  price,
  accessory,
  productName,
  eyebrow,
  descriptor,
  breadcrumbs,
  models,
  defaultModelId,
  image,
  stats,
  configureHref,
  brochureHref,
  representative,
  stageStyle,
}: {
  productSlug: string;
  price?: ProductPrice | null;
  accessory?: boolean;
  productName: string;
  eyebrow: string;
  descriptor: string;
  breadcrumbs: ReactNode;
  models: HeroModel[];
  defaultModelId: string | null;
  image?: { src: string; alt: string };
  stats: HeroStat[];
  configureHref?: string;
  brochureHref?: string;
  /** Local models are representative of the range, so say so. */
  representative: boolean;
  /** Shared-element (view transition) name, matching the product cards. */
  stageStyle?: CSSProperties;
}) {
  const hasProductView = Boolean(representative && image);
  const [selectedId, select] = useSelectedModel(
    productSlug,
    hasProductView ? "" : (defaultModelId ?? ""),
  );
  useEffect(() => {
    if (!accessory) return;
    const restore = () => {
      const style = new URLSearchParams(window.location.search).get("style");
      select(models.find((model) => model.id === style)?.id ?? "");
    };
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [accessory, models, select]);
  function chooseStyle(id: string) {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("style", id);
    else url.searchParams.delete("style");
    window.history.replaceState(null, "", url);
    select(id);
  }
  const active =
    models.find((model) => model.id === selectedId) ??
    models.find((model) => model.id === defaultModelId) ??
    models[0];
  const showModel = Boolean(
    active?.studio && (!hasProductView || (accessory && selectedId)),
  );
  const shot =
    showModel && active?.studio
      ? { src: active.studio, alt: `${active.name} studio render` }
      : image;

  const preview = useRef<HTMLDialogElement>(null);
  const studioImage = shot && (
    <HeroStudioImage
      {...shot}
      crop={showModel ? active?.crop : undefined}
      style={stageStyle}
    />
  );
  const step = (delta: number) => {
    const views = ["", ...models.map((model) => model.id)];
    chooseStyle(
      views[(views.indexOf(selectedId) + delta + views.length) % views.length],
    );
  };
  return (
    <InnerPageHero
      layout={shot ? "studio" : "text"}
      mediaAfterTitle={accessory && Boolean(shot)}
      headingId="product-title"
      eyebrow={eyebrow}
      title={productName}
      description={descriptor}
      breadcrumbs={breadcrumbs}
      actions={
        <>
          <PrimaryButton asChild>
            <QuoteRequestTrigger>
              {accessory ? "Check compatibility" : "Request a quote"}{" "}
              <ArrowRight aria-hidden className="size-4" />
            </QuoteRequestTrigger>
          </PrimaryButton>
          <SaveButton
            accessory={accessory}
            variant={accessory ? selectedId : undefined}
            slug={productSlug}
            title={productName}
          />
          {configureHref && (
            <SecondaryButton asChild>
              <Link href={configureHref as never}>Configure</Link>
            </SecondaryButton>
          )}
          {active && !accessory && (
            <SecondaryButton asChild>
              <a href="#design">
                <Rotate3d aria-hidden className="size-4" /> Explore in 3D
              </a>
            </SecondaryButton>
          )}
        </>
      }
      details={
        <>
          {accessory && image && models.length > 0 && (
            <fieldset className="max-w-md min-w-0 scroll-mb-24">
              <legend className="mb-3 text-sm font-semibold">
                Choose a style
              </legend>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {models.map((model) => (
                  <label
                    key={model.id}
                    className="border-line hover:border-accent has-checked:border-accent has-checked:ring-accent has-focus-visible:outline-accent flex cursor-pointer flex-col items-center rounded-xl border bg-white p-2 text-center transition-colors has-checked:ring-1 has-focus-visible:outline-2 has-focus-visible:outline-offset-4"
                  >
                    <input
                      className="sr-only"
                      type="radio"
                      name="accessory-style"
                      value={model.id}
                      checked={selectedId === model.id}
                      onChange={() => chooseStyle(model.id)}
                    />
                    <HeroStudioImage
                      thumbnail
                      src={image.src}
                      alt=""
                      crop={model.crop}
                    />
                    <span className="mt-2 text-xs leading-snug font-medium sm:text-sm">
                      {model.name}
                    </span>
                  </label>
                ))}
              </div>
              <div className="text-ink-muted mt-2 flex min-h-10 items-center justify-between gap-3 text-xs">
                <span aria-live="polite">
                  {selectedId ||
                    "Select a style or enquire about the full range."}
                </span>
                {selectedId && (
                  <ButtonControl
                    type="button"
                    className="text-accent min-h-10 font-semibold underline"
                    onClick={() => chooseStyle("")}
                  >
                    View all styles
                  </ButtonControl>
                )}
              </div>
            </fieldset>
          )}
          {!accessory && (
            <p className="mb-4 flex flex-wrap items-baseline gap-2">
              <span className="text-accent text-xl font-semibold tracking-tight">
                {formatPrice(price)}
              </span>
              {price && (
                <span className="text-ink-muted text-sm">per unit</span>
              )}
            </p>
          )}
          {stats.length > 0 && (
            <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
              {stats.map(({ label, value }) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-ink-muted">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {brochureHref && (
            <a
              href={brochureHref}
              download
              className="text-accent mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline"
            >
              <Download aria-hidden className="size-4" /> Download the brochure
            </a>
          )}
        </>
      }
      media={
        accessory && shot ? (
          <div className="relative h-full max-lg:mx-auto max-lg:max-w-lg">
            {studioImage}
            <ButtonControl
              type="button"
              aria-label="Enlarge concept"
              onClick={() => preview.current?.showModal()}
              className="border-line absolute top-2 right-2 grid size-11 place-items-center rounded-full border bg-white shadow-sm"
            >
              <Expand aria-hidden className="size-4" />
            </ButtonControl>
            <dialog
              ref={preview}
              aria-label={productName + " concepts"}
              className="m-auto w-[94vw] max-w-6xl bg-white p-4 backdrop:bg-black/70"
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft") step(-1);
                if (event.key === "ArrowRight") step(1);
              }}
            >
              <div className="flex items-center justify-between">
                <span aria-live="polite" className="font-semibold">
                  {showModel ? active.name : productName}
                </span>
                <ButtonControl
                  type="button"
                  className="grid size-11 place-items-center"
                  aria-label="Close preview"
                  onClick={() => preview.current?.close()}
                >
                  <X aria-hidden />
                </ButtonControl>
              </div>
              <div className="lg:h-[65dvh]">{studioImage}</div>
              <div className="flex justify-center gap-6">
                <ButtonControl
                  type="button"
                  className="grid size-11 place-items-center"
                  aria-label="Previous concept"
                  onClick={() => step(-1)}
                >
                  <ArrowLeft aria-hidden />
                </ButtonControl>
                <ButtonControl
                  type="button"
                  className="grid size-11 place-items-center"
                  aria-label="Next concept"
                  onClick={() => step(1)}
                >
                  <ArrowRight aria-hidden />
                </ButtonControl>
              </div>
            </dialog>
          </div>
        ) : (
          studioImage
        )
      }
    />
  );
}
