"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";
import type { ProductModel } from "@/lib/products/experience";
import { formatPrice } from "@/lib/products/pricing";
import type { CatalogueProduct } from "@/lib/products/catalogue";
import { ButtonControl, SecondaryButton } from "@/components/ui/button";
import { brandSettings } from "@/config/brand";

const Viewer = dynamic(
  () =>
    import("./detail/product-model-viewer").then(
      (module) => module.ProductModelViewer,
    ),
  {
    ssr: false,
    loading: () => (
      <p role="status" className="p-8">
        Loading 3D viewer…
      </p>
    ),
  },
);
type Preview = {
  model: ProductModel | null;
  gallery: { src: string; alt: string }[];
  specs: { label: string; value: string }[];
};

export function CatalogueQuickView({
  product,
  actions,
}: {
  product: CatalogueProduct;
  actions: ReactNode;
}) {
  const [preview, setPreview] = useState<Preview | null>();
  const [imageIndex, setImageIndex] = useState(0);
  const [showModel, setShowModel] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/products/preview/${encodeURIComponent(product.slug)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Preview unavailable");
        setPreview((await response.json()) as Preview);
      })
      .catch(() => {
        if (!controller.signal.aborted) setPreview(null);
      });
    return () => controller.abort();
  }, [product.slug, attempt]);
  const gallery = preview?.gallery.length
    ? preview.gallery
    : product.image
      ? [product.image]
      : [];
  const image = gallery[imageIndex] ?? gallery[0];
  return (
    <div className="grid gap-7 md:grid-cols-2">
      <div className="min-w-0">
        {showModel && preview?.model ? (
          <Viewer
            model={preview.model}
            fallback={{
              src: image?.src ?? brandSettings.logoDark,
              alt: image?.alt || product.title,
            }}
          />
        ) : (
          <div className="bg-surface-muted relative grid aspect-[4/3] place-items-center">
            {image ? (
              <Image
                src={image.src}
                alt={image.alt || product.title}
                fill
                sizes="(min-width:768px) 48vw, 90vw"
                className="object-contain"
              />
            ) : (
              <p>Image unavailable</p>
            )}
          </div>
        )}
        {gallery.length > 1 && (
          <div
            className="mt-3 flex flex-wrap gap-2"
            aria-label="Product images"
          >
            {gallery.map((item, index) => (
              <ButtonControl
                key={item.src}
                type="button"
                onClick={() => {
                  setImageIndex(index);
                  setShowModel(false);
                }}
                aria-pressed={!showModel && imageIndex === index}
                aria-label={`View image ${index + 1}`}
                className="border-line aria-pressed:border-accent relative size-14 border"
              >
                <Image
                  src={item.src}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-contain"
                />
              </ButtonControl>
            ))}
          </div>
        )}
        {preview?.model && (
          <SecondaryButton
            className="mt-4"
            onClick={() => setShowModel(!showModel)}
          >
            {showModel ? "Back to images" : "Explore in 3D"}
          </SecondaryButton>
        )}
      </div>
      <div className="min-w-0">
        <p className="text-accent text-lg font-semibold">
          {formatPrice(product.price)}
        </p>
        <p className="type-body text-ink-muted">{product.summary}</p>
        <div className="mt-5 flex flex-wrap gap-2">{actions}</div>
        {preview === undefined && (
          <p role="status" className="mt-5 text-sm">
            Loading product details…
          </p>
        )}
        {preview === null && (
          <p role="alert" className="mt-5 text-sm">
            Additional details are unavailable.{" "}
            <SecondaryButton
              type="button"
              onClick={() => {
                setPreview(undefined);
                retry(attempt + 1);
              }}
            >
              Try again
            </SecondaryButton>
          </p>
        )}
        {!!preview?.specs.length && (
          <dl className="border-line divide-line mt-6 divide-y border-t text-sm">
            {preview.specs.map(({ label, value }, i) => (
              <div
                key={`${label}-${i}`}
                className="grid grid-cols-2 gap-3 py-2"
              >
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
