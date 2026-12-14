import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  SelectedModelPreview,
  type ModelImageMap,
} from "../selected-model-preview";
import type { ShowcaseImage } from "./types";
import { QuoteRequestTrigger } from "@/components/products/quote-request-modal";

/**
 * Closing dark conversion CTA section with reactive selected-model preview.
 * Used exclusively on the single product page.
 */
export function FinalCta({
  productSlug,
  productName,
  configureHref,
  image,
  imagesByModel,
  defaultModelId,
}: {
  productSlug?: string;
  productName: string;
  configureHref?: string;
  image: ShowcaseImage | null;
  imagesByModel?: ModelImageMap;
  defaultModelId?: string | null;
}) {
  return (
    <section
      aria-labelledby="cta-title"
      className="relative isolate overflow-hidden bg-[#0a0f0e] text-white"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_70%_60%,rgb(47_121_104/0.35),transparent_70%)]"
      />
      <div className="site-content grid items-center gap-12 py-24 md:py-32 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#6ee7b7] uppercase">
            Project support
          </p>
          <h2
            id="cta-title"
            className="mt-3 text-[clamp(2.5rem,5.5vw,5rem)] leading-[0.95] font-semibold tracking-[-0.04em] text-balance"
          >
            Bring {productName} into your next project.
          </h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/60">
            Share your room, equipment list and timeline. The ONESPACE team will
            recommend the right configuration and prepare a quote.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <QuoteRequestTrigger
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-[#0a0f0e] transition-colors hover:bg-[#6ee7b7]"
            >
              Request a quote <ArrowRight aria-hidden className="size-4" />
            </QuoteRequestTrigger>
            {configureHref && (
              <Link
                href={configureHref as never}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-7 text-sm font-semibold transition-colors hover:border-white hover:bg-white/5"
              >
                Configure
              </Link>
            )}
          </div>
        </div>
        {image && (
          <div className="relative aspect-[4/3] lg:col-span-6">
            <div
              aria-hidden
              className="absolute inset-x-[15%] bottom-[8%] h-[14%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(110_231_183/0.25),transparent)] blur-xl"
            />
            {image.mode === "cutout" ? (
              productSlug && imagesByModel ? (
                <SelectedModelPreview
                  productSlug={productSlug}
                  defaultModelId={defaultModelId ?? null}
                  imagesByModel={imagesByModel}
                  fallback={{ src: image.src, alt: image.alt }}
                  mode="cutout"
                  sizes="(min-width:1024px) 46vw, 100vw"
                />
              ) : (
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width:1024px) 46vw, 100vw"
                  className="object-contain drop-shadow-[0_40px_50px_rgb(0_0_0/0.55)]"
                />
              )
            ) : (
              <div className="relative size-full overflow-hidden rounded-[2rem] bg-[#f5f5f7]">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width:1024px) 46vw, 100vw"
                  className={
                    image.mode === "photo"
                      ? "object-cover"
                      : "object-contain p-8 mix-blend-multiply"
                  }
                />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
