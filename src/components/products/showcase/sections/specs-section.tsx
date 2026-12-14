import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import type { ProductDocument } from "@/lib/products/experience";
import { cn } from "@/lib/utils";
import {
  SelectedModelPreview,
  type ModelImageMap,
} from "../selected-model-preview";
import { sectionTitleClass, type ShowcaseImage, type SpecGroup } from "./types";

/**
 * Technical Specifications section — sticky model preview synced to selected
 * 3D variant + categorized engineering parameter matrix.
 * Used exclusively on the single product page.
 */
export function SpecsSection({
  productSlug,
  productName,
  groups,
  options,
  image,
  imagesByModel,
  defaultModelId,
  datasheet,
  contactHref,
}: {
  productSlug?: string;
  productName: string;
  groups: SpecGroup[];
  options: { title: string; items: { name: string; note?: string }[] }[];
  image: ShowcaseImage | null;
  imagesByModel?: ModelImageMap;
  defaultModelId?: string | null;
  datasheet?: ProductDocument;
  contactHref: string;
}) {
  const confirmed = groups.filter((group) => group.items.length > 0);
  if (!confirmed.length && !options.length) return null;

  return (
    <section
      id="specs"
      aria-labelledby="specs-title"
      className="relative isolate scroll-mt-32 overflow-hidden border-t border-white/10 bg-[#0a0f0e] py-24 text-white md:py-32"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(50%_40%_at_20%_30%,rgb(47_121_104/0.28),transparent_70%)]"
      />
      <div className="site-content grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-40">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#6ee7b7] uppercase">
              Specifications
            </p>
            <h2 id="specs-title" className={cn(sectionTitleClass, "mt-3")}>
              {productName} at a glance.
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-white/60">
              Dimensions, equipment capacity and compatibility are confirmed
              against your room and device schedule.
            </p>
            {image && (
              <div
                className={cn(
                  "relative mt-10 aspect-[4/3] overflow-hidden rounded-[2rem]",
                  image.mode === "studio" && "bg-[#f5f5f7]",
                )}
              >
                {productSlug && imagesByModel ? (
                  <SelectedModelPreview
                    productSlug={productSlug}
                    defaultModelId={defaultModelId ?? null}
                    imagesByModel={imagesByModel}
                    fallback={{ src: image.src, alt: image.alt }}
                    mode={image.mode}
                    sizes="(min-width:1024px) 38vw, 100vw"
                  />
                ) : (
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(min-width:1024px) 38vw, 100vw"
                    className={cn(
                      image.mode === "photo"
                        ? "object-cover"
                        : "object-contain",
                      image.mode === "cutout" &&
                        "p-2 drop-shadow-[0_30px_40px_rgb(0_0_0/0.5)]",
                      image.mode === "studio" && "p-6 mix-blend-multiply",
                    )}
                  />
                )}
              </div>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              {datasheet && (
                <a
                  href={datasheet.href}
                  download
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[#0a0f0e] transition-colors hover:bg-[#6ee7b7]"
                >
                  <Download aria-hidden className="size-4" />
                  {datasheet.kindLabel} ({datasheet.format})
                </a>
              )}
              <Link
                href={contactHref as never}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-semibold transition-colors hover:border-white hover:bg-white/5"
              >
                Request technical details
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="space-y-12 lg:col-span-7">
          {confirmed.map((group) => (
            <div key={group.name}>
              <h3 className="font-mono text-xs font-semibold tracking-[0.14em] text-white/45 uppercase">
                {group.name}
              </h3>
              <dl className="mt-4 divide-y divide-white/10 border-y border-white/10">
                {group.items.map((item) => (
                  <div
                    key={item.label}
                    className="grid gap-1 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] sm:gap-6"
                  >
                    <dt className="text-white/60">{item.label}</dt>
                    <dd className="font-medium sm:text-right">
                      {[item.value, item.unit].filter(Boolean).join(" ") ||
                        "Confirmed during project review"}
                      {item.note && (
                        <span className="mt-1 block text-xs font-normal text-white/45">
                          {item.note}
                        </span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}

          {options.length > 0 && (
            <div>
              <h3 className="font-mono text-xs font-semibold tracking-[0.14em] text-white/45 uppercase">
                Options
              </h3>
              <dl className="mt-4 divide-y divide-white/10 border-y border-white/10">
                {options.map((group) => (
                  <div
                    key={group.title}
                    className="grid gap-1 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] sm:gap-6"
                  >
                    <dt className="text-white/60">{group.title}</dt>
                    <dd className="font-medium sm:text-right">
                      {group.items.map((item) => (
                        <span key={item.name} className="block">
                          {item.name}
                          {item.note && (
                            <span className="block text-xs font-normal text-white/45">
                              {item.note}
                            </span>
                          )}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
