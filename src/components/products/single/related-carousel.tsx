"use client";

import { PrimaryButton, SecondaryButton } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import styles from "./related-carousel.module.css";
import { routes } from "@/lib/routes";
import { useCarouselWheel } from "./use-carousel-wheel";

type RelatedItem = {
  slug: string;
  name: string;
  src: string;
  alt: string;
  use: string;
  detail: string;
  /** Overrides the default product page link. */
  href?: string;
};

export function RelatedCarousel({
  items,
  id = "related-products",
  title = "Related products",
  noun = "product",
  nounPlural = "products",
  allLink,
  nameClassName = "text-accent",
}: {
  items: RelatedItem[];
  id?: string;
  title?: string;
  noun?: string;
  nounPlural?: string;
  allLink?: { href: string; label: string };
  nameClassName?: string;
}) {
  const frame = useRef<HTMLElement>(null);
  const comparison = useRef<HTMLDialogElement>(null);
  const start = useRef(0);
  const [drag, setDrag] = useState<number | null>(null);
  const [position, setPosition] = useState(0);
  const multiple = items.length > 1;
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const playing = multiple && visible && !reducedMotion && drag === null;

  useEffect(() => {
    if (!multiple || !frame.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.intersectionRatio >= 0.3),
      { threshold: 0.3 },
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [multiple]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (
        document.hidden ||
        comparison.current?.open ||
        frame.current?.querySelector("a:hover, button:hover, :focus-visible") ||
        frame.current?.matches(":focus-visible")
      )
        return;
      setPosition((n) => n + 1);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [playing, position]);
  const indexAt = (n: number) =>
    ((n % items.length) + items.length) % items.length;
  const index = indexAt(position);
  const current = items[index];

  function move(step: number) {
    if (multiple && !comparison.current?.open) setPosition((n) => n + step);
  }
  useCarouselWheel(frame, move);
  if (!current) return null;

  return (
    <section
      ref={frame}
      id={id}
      aria-labelledby={`${id}-title`}
      aria-roledescription="carousel"
      tabIndex={multiple ? 0 : undefined}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") move(1);
        if (event.key === "ArrowLeft") move(-1);
      }}
      className="text-brand-900 relative scroll-mt-44 overflow-hidden bg-white py-14 text-center outline-offset-[-3px] md:py-20"
    >
      <h2
        id={`${id}-title`}
        className="text-[clamp(2rem,5vw,4rem)] leading-tight font-bold tracking-[-0.05em]"
      >
        {title}
      </h2>
      <div aria-live={playing ? "off" : "polite"} aria-atomic="true">
        <span className="sr-only">
          {index + 1} of {items.length}
        </span>
        <h3
          className={`${nameClassName} mx-auto mt-6 flex min-h-[2em] max-w-[92%] items-center justify-center text-[clamp(2rem,6vw,6rem)] leading-none font-bold tracking-[-0.05em] uppercase md:min-h-[1.25em]`}
        >
          <span key={position} className={styles.reveal}>
            {current.name}
          </span>
        </h3>
      </div>
      <div className="relative">
        <div
          className="relative mx-auto h-[clamp(15rem,min(40vw,46svh),34rem)] w-[72%] touch-pan-y select-none sm:w-[calc(50%+min(13vw,16svh,12rem))]"
          style={{
            cursor: multiple
              ? drag === null
                ? "grab"
                : "grabbing"
              : undefined,
          }}
          onPointerDown={(event) => {
            if (!multiple || !event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            start.current = event.clientX;
            setDrag(0);
          }}
          onPointerMove={(event) => {
            if (
              event.currentTarget.hasPointerCapture(event.pointerId) &&
              drag !== null
            )
              setDrag(event.clientX - start.current);
          }}
          onPointerUp={(event) => {
            if (drag === null || !event.isPrimary) return;
            const distance = event.clientX - start.current;
            if (Math.abs(distance) > 35) move(-Math.sign(distance));
            else if (Math.abs(distance) < 5) {
              const bounds = event.currentTarget.getBoundingClientRect();
              if (event.clientX < bounds.left) move(-1);
              if (event.clientX > bounds.right) move(1);
            }
            setDrag(null);
          }}
          onLostPointerCapture={() => setDrag(null)}
        >
          {(multiple ? [-2, -1, 0, 1, 2] : [0]).map((offset) => {
            const item = items[indexAt(position + offset)];
            return (
              <div
                key={position + offset}
                aria-hidden={offset !== 0}
                className={`absolute inset-0 ${drag === null ? "motion-safe:transition-[transform,opacity] motion-safe:duration-800 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]" : ""}`}
                style={{
                  transform: `translateX(calc(${offset * 50}vw + ${drag ?? 0}px)) scale(${offset ? 0.88 : 1})`,
                  opacity: offset ? 0.55 : 1,
                }}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  draggable={false}
                  fill
                  sizes="(max-width:640px) 78vw, 65vw"
                  className="object-contain"
                />
              </div>
            );
          })}
        </div>
        {multiple && (
          <div className="pointer-events-none absolute inset-x-[1%] top-1/2 flex -translate-y-1/2 justify-between sm:inset-x-[5%]">
            {[-1, 1].map((step) => {
              const Icon = step === 1 ? ChevronRight : ChevronLeft;
              return (
                <button
                  key={step}
                  type="button"
                  aria-label={step === 1 ? `Next ${noun}` : `Previous ${noun}`}
                  onClick={() => move(step)}
                  className="border-line text-brand-950 hover:bg-brand-950 pointer-events-auto grid size-11 cursor-pointer place-items-center rounded-full border bg-white shadow-md transition-colors hover:text-white sm:size-13"
                >
                  <Icon size={22} />
                </button>
              );
            })}
          </div>
        )}
      </div>
      <p className="text-brand-800 mx-auto mt-5 max-w-xl px-5">
        <strong className="text-brand-900 block text-xl">{current.use}</strong>
        {current.detail}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <PrimaryButton asChild>
          <Link
            href={(current.href ?? routes.product(current.slug)) as never}
            aria-label={`Explore ${current.name}`}
          >
            Explore
          </Link>
        </PrimaryButton>
        <SecondaryButton
          className="max-sm:px-3"
          type="button"
          onClick={() => comparison.current?.showModal()}
        >
          Compare {nounPlural} <ArrowRight size={18} />
        </SecondaryButton>
        {allLink && (
          <Link
            href={allLink.href as never}
            className="text-accent hidden items-center gap-2 text-sm font-semibold hover:underline sm:inline-flex"
          >
            {allLink.label} <ArrowRight aria-hidden size={18} />
          </Link>
        )}
      </div>
      <dialog
        ref={comparison}
        aria-label={`Compare ${nounPlural}`}
        onKeyDown={(event) => event.stopPropagation()}
        className="m-auto w-[94%] max-w-4xl rounded-2xl bg-white p-5 text-left backdrop:bg-black/50"
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-xl font-bold capitalize">Compare {nounPlural}</h3>
          <SecondaryButton
            type="button"
            onClick={() => comparison.current?.close()}
          >
            Close
          </SecondaryButton>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm [&_td]:p-3 [&_th]:p-3">
            <thead>
              <tr>
                <th className="capitalize">{noun}</th>
                <th>Best for</th>
                <th>Design</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item.slug}
                  className="border-t border-neutral-200"
                  aria-current={item.slug === current.slug}
                >
                  <th scope="row">
                    <Link
                      className="text-accent underline"
                      href={(item.href ?? routes.product(item.slug)) as never}
                    >
                      {item.name}
                    </Link>
                  </th>
                  <td>{item.use}</td>
                  <td>{item.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </dialog>
    </section>
  );
}
