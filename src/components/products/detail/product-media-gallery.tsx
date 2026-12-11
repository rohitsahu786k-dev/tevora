"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type { ProductModel } from "@/lib/products/experience";
import { cn } from "@/lib/utils";

export type GalleryImage = { src: string; alt: string; label?: string };

// The viewer (and ~1 MB of WebGL code) is only fetched when 3D is shown.
const ProductModelViewer = dynamic(
  () => import("./product-model-viewer").then((m) => m.ProductModelViewer),
  {
    ssr: false,
    loading: () => (
      <div className="bg-surface-muted grid aspect-[4/3] w-full place-items-center">
        <span className="type-model text-ink-muted">LOADING 3D VIEW</span>
      </div>
    ),
  },
);

/**
 * Unified product gallery: image slides plus, when the product has a valid GLB,
 * a 3D slide. Images and 3D share one stage so layout never shifts.
 */
export function ProductMediaGallery({
  images,
  model,
  productName,
  stageStyle,
}: {
  images: GalleryImage[];
  model: ProductModel | null;
  productName: string;
  stageStyle?: CSSProperties;
}) {
  const has3d = Boolean(model);
  const slides = [
    ...(has3d ? [{ kind: "model" as const }] : []),
    ...images.map((image) => ({ kind: "image" as const, image })),
  ];
  const firstImage = has3d ? 1 : 0;
  const [active, setActive] = useState(
    has3d && model?.defaultView === "3d" ? 0 : firstImage,
  );
  const [lastImage, setLastImage] = useState(firstImage);
  const [viewerMounted, setViewerMounted] = useState(
    has3d && model?.defaultView === "3d",
  );
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [open, setOpen] = useState(false);
  const touchStart = useRef<number | null>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  const go = useCallback(
    (index: number) => {
      if (!slides.length) return;
      const next = (index + slides.length) % slides.length;
      setActive(next);
      setZoomed(false);
      if (slides[next]?.kind === "model") setViewerMounted(true);
      else setLastImage(next);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [slides.length, has3d],
  );

  const imageIndexes = slides.flatMap((slide, index) =>
    slide.kind === "image" ? [index] : [],
  );
  const stepImage = useCallback(
    (direction: number) => {
      if (!imageIndexes.length) return;
      const position = imageIndexes.indexOf(active);
      const next =
        imageIndexes[
          (Math.max(position, 0) + direction + imageIndexes.length) %
            imageIndexes.length
        ]!;
      go(next);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [active, go, imageIndexes.length],
  );

  // Full-screen image preview: lock scroll, arrow/escape keys, focus trap.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    const trigger = openRef.current;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "ArrowRight") stepImage(1);
      if (event.key === "ArrowLeft") stepImage(-1);
      if (event.key === "Tab" && dialogRef.current) {
        const items = [
          ...dialogRef.current.querySelectorAll<HTMLElement>("button"),
        ];
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open, stepImage]);

  if (!slides.length) return null;
  const current = slides[active] ?? slides[0]!;
  const currentImage = current.kind === "image" ? current.image : null;
  const multiple = slides.length > 1;

  const trackPointer = (event: React.PointerEvent<HTMLElement>) => {
    if (!zoomed) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setOrigin({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div className="w-full">
      {has3d && (
        <div
          role="tablist"
          aria-label="Product view"
          className="border-line mb-3 inline-flex border bg-white p-1"
        >
          {[
            {
              id: "3d",
              label: "3D View",
              icon: Box,
              selected: current.kind === "model",
              onSelect: () => go(0),
            },
            {
              id: "images",
              label: "Image View",
              icon: Images,
              selected: current.kind === "image",
              onSelect: () => go(lastImage),
              disabled: !images.length,
            },
          ].map(({ id, label, icon: Icon, selected, onSelect, disabled }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={selected}
              disabled={disabled}
              onClick={onSelect}
              className={cn(
                "inline-flex min-h-10 items-center gap-2 px-4 text-sm font-semibold transition-colors disabled:opacity-40",
                selected
                  ? "bg-brand-900 text-white"
                  : "text-graphite hover:bg-surface-muted",
              )}
            >
              <Icon aria-hidden className="size-4" />
              {label}
            </button>
          ))}
        </div>
      )}

      <div className="border-line relative border bg-white" style={stageStyle}>
        {viewerMounted && model && (
          <div hidden={current.kind !== "model"}>
            <ProductModelViewer
              model={model}
              fallback={{
                src: images[0]?.src ?? model.poster ?? "",
                alt: images[0]?.alt ?? model.alt,
              }}
            />
          </div>
        )}

        {currentImage && (
          <div
            className="relative aspect-[4/3] overflow-hidden"
            onTouchStart={(event) =>
              (touchStart.current = event.touches[0]?.clientX ?? null)
            }
            onTouchEnd={(event) => {
              if (touchStart.current === null || zoomed) return;
              const delta =
                (event.changedTouches[0]?.clientX ?? touchStart.current) -
                touchStart.current;
              if (Math.abs(delta) > 45) stepImage(delta < 0 ? 1 : -1);
              touchStart.current = null;
            }}
          >
            <button
              type="button"
              onClick={(event) => {
                trackPointer(
                  event as unknown as React.PointerEvent<HTMLElement>,
                );
                setZoomed((value) => !value);
              }}
              onPointerMove={trackPointer}
              aria-label={zoomed ? "Zoom out of image" : "Zoom into image"}
              aria-pressed={zoomed}
              className={cn(
                "absolute inset-0 block size-full",
                zoomed ? "cursor-zoom-out" : "cursor-zoom-in",
              )}
            >
              <Image
                key={currentImage.src}
                src={currentImage.src}
                alt={currentImage.alt}
                fill
                priority={active === firstImage}
                sizes="(min-width:1024px) 58vw, 100vw"
                className="object-contain transition-transform duration-300 ease-out motion-reduce:transition-none"
                style={{
                  transform: zoomed ? "scale(2.2)" : "scale(1)",
                  transformOrigin: `${origin.x}% ${origin.y}%`,
                }}
              />
            </button>
            <button
              ref={openRef}
              type="button"
              onClick={() => setOpen(true)}
              className="absolute top-3 right-3 grid size-11 place-items-center border border-black/10 bg-white/90 hover:bg-white"
              aria-label="Open full-screen image preview"
            >
              <Expand aria-hidden className="size-4" />
            </button>
            {(currentImage.label || imageIndexes.length > 1) && (
              <div className="bg-brand-950 pointer-events-none absolute bottom-3 left-3 px-3 py-1.5 text-xs text-white">
                {currentImage.label}
                {currentImage.label && imageIndexes.length > 1 ? " · " : ""}
                {imageIndexes.length > 1
                  ? `${imageIndexes.indexOf(active) + 1} / ${imageIndexes.length}`
                  : ""}
              </div>
            )}
          </div>
        )}

        {multiple && (
          <>
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label="Previous"
              className="absolute top-1/2 left-3 z-10 grid size-11 -translate-y-1/2 place-items-center border border-black/10 bg-white/90 hover:bg-white"
            >
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label="Next"
              className="absolute top-1/2 right-3 z-10 grid size-11 -translate-y-1/2 place-items-center border border-black/10 bg-white/90 hover:bg-white"
            >
              <ChevronRight aria-hidden className="size-5" />
            </button>
          </>
        )}
      </div>

      {multiple && (
        <ul
          className="mt-3 flex gap-2 overflow-x-auto pb-1"
          aria-label="Product media thumbnails"
        >
          {slides.map((slide, index) => (
            <li
              key={
                slide.kind === "model" ? "model" : `${slide.image.src}-${index}`
              }
            >
              <button
                type="button"
                onClick={() => go(index)}
                aria-current={active === index ? "true" : undefined}
                aria-label={
                  slide.kind === "model"
                    ? "Show interactive 3D model"
                    : `Show image ${slide.image.label ?? index + (has3d ? 0 : 1)}`
                }
                className={cn(
                  "relative grid h-16 w-24 shrink-0 place-items-center overflow-hidden border-2 bg-white transition-colors",
                  active === index
                    ? "border-accent"
                    : "border-line hover:border-graphite",
                )}
              >
                {slide.kind === "model" ? (
                  <span className="flex flex-col items-center gap-1 text-xs font-semibold">
                    <Box aria-hidden className="text-accent size-5" />
                    3D
                  </span>
                ) : (
                  <Image
                    src={slide.image.src}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-contain"
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && currentImage && (
        <div
          ref={dialogRef}
          className="bg-brand-950/95 fixed inset-0 z-[120] grid place-items-center p-4 text-white md:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <h2 id={titleId} className="sr-only">
            {productName} image preview
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close full-screen preview"
            className="absolute top-4 right-4 grid size-12 place-items-center border border-white/30 hover:bg-white/10"
          >
            <X aria-hidden className="size-5" />
          </button>
          <div className="relative h-[min(80vh,60rem)] w-full max-w-6xl">
            <Image
              src={currentImage.src}
              alt={currentImage.alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
          {imageIndexes.length > 1 && (
            <div className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 justify-between">
              <button
                type="button"
                onClick={() => stepImage(-1)}
                aria-label="Previous image"
                className="grid size-12 place-items-center border border-white/30 hover:bg-white/10"
              >
                <ChevronLeft aria-hidden className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => stepImage(1)}
                aria-label="Next image"
                className="grid size-12 place-items-center border border-white/30 hover:bg-white/10"
              >
                <ChevronRight aria-hidden className="size-5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
