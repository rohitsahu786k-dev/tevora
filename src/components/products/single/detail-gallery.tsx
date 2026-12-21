"use client";

import { ButtonControl } from "@/components/ui/button";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import { useRef, useState } from "react";

export type GalleryPhoto = { file: string; title: string; alt: string };
const control =
  "grid size-12 place-items-center border border-white/50 hover:bg-white hover:text-brand-900 transition-colors";

export function DetailGallery({
  name,
  photos,
}: {
  name: string;
  photos: GalleryPhoto[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const current = photos[index];

  function step(direction: number) {
    setIndex((i) => (i + direction + photos.length) % photos.length);
  }

  return (
    <section
      id="gallery"
      aria-labelledby="detail-gallery-title"
      className="site-content scroll-mt-24 py-12 md:py-[5vw]"
    >
      <p className="type-eyebrow text-accent">Product gallery</p>
      <h2
        id="detail-gallery-title"
        className="text-brand-900 mt-3 mb-7 text-[clamp(2.5rem,5vw,6rem)] leading-none font-semibold tracking-[-0.055em]"
      >
        {name} in <em className="text-accent">detail</em>
      </h2>
      <div
        className={
          photos.length === 1
            ? "mx-auto grid max-w-4xl"
            : photos.length === 3
              ? "grid gap-3 md:grid-cols-[1.85fr_1fr] md:grid-rows-2 md:gap-4"
              : "grid gap-4 md:grid-cols-2"
        }
      >
        {photos.map(({ file, title, alt }, i) => (
          <ButtonControl
            type="button"
            key={file}
            aria-label={`Enlarge ${title}`}
            aria-haspopup="dialog"
            onClick={() => {
              setIndex(i);
              dialog.current?.showModal();
            }}
            className={
              "group bg-surface-muted relative aspect-video overflow-hidden text-white " +
              (photos.length === 3
                ? "first:md:row-span-2 first:md:aspect-auto"
                : "")
            }
          >
            <Image
              alt={alt}
              src={file}
              fill
              sizes={
                i === 0
                  ? "(min-width:768px) 59vw, 96vw"
                  : "(min-width:768px) 32vw, 96vw"
              }
              className="object-contain p-3 motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
            />
            <span className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-linear-to-t from-black/80 to-transparent p-4 pt-12 text-left text-sm font-medium lg:p-6 lg:pt-16 lg:text-lg">
              <span className="font-mono text-xs">0{i + 1}</span>
              {title}
              <Maximize2 aria-hidden className="ml-auto size-4 shrink-0" />
            </span>
          </ButtonControl>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label="Product gallery"
        className="bg-brand-900 fixed inset-0 m-auto w-[94vw] max-w-7xl text-white backdrop:bg-black/85"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        <div className="relative h-[min(70dvh,53vw)]">
          <Image
            src={current.file}
            alt={current.alt}
            fill
            sizes="94vw"
            className="bg-white object-contain"
          />
          <ButtonControl
            type="button"
            className={`${control} bg-brand-900 absolute top-2 right-2`}
            aria-label="Close gallery"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </ButtonControl>
        </div>
        <div className="flex items-center gap-2 p-3 md:p-5">
          <p className="mr-auto text-sm md:text-lg" aria-live="polite">
            <span className="mr-2 font-mono text-xs">
              0{index + 1} / 0{photos.length}
            </span>
            {current.title}
          </p>
          <ButtonControl
            type="button"
            className={photos.length > 1 ? control : "hidden"}
            aria-label="Previous image"
            onClick={() => step(-1)}
          >
            <ArrowLeft />
          </ButtonControl>
          <ButtonControl
            type="button"
            className={photos.length > 1 ? control : "hidden"}
            aria-label="Next image"
            onClick={() => step(1)}
          >
            <ArrowRight />
          </ButtonControl>
        </div>
      </dialog>
    </section>
  );
}
