"use client";

import { ButtonControl, PrimaryButton } from "@/components/ui/button";
import { useState } from "react";
import Image from "next/image";
import Link from "@/components/navigation/page-link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { routes } from "@/lib/routes";
import { SaveButton } from "@/components/products/saved";

type Scene = { src: string; alt: string };
type Item = {
  slug: string;
  name: string;
  label: string;
  summary: string;
  thumbnail?: string;
  marker?: [number, number];
};

const number = (index: number) => String(index + 1).padStart(2, "0");

export function ExplorerControls({
  image,
  items,
}: {
  image: Scene;
  items: Item[];
}) {
  const [selected, setSelected] = useState(0);

  const active = items[selected];

  function move(delta: number) {
    setSelected((index) => (index + delta + items.length) % items.length);
  }
  return (
    <div>
      <div className="bg-brand-950 grid overflow-hidden rounded-2xl text-white lg:grid-cols-[minmax(0,1.9fr)_minmax(22rem,1fr)]">
        <div className="relative aspect-[8/5] self-center">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width:1024px) 60vw, 95vw"
            className="object-cover"
          />
          {items.map(
            ({ slug, name, marker }, index) =>
              marker && (
                <ButtonControl
                  key={slug}
                  type="button"
                  aria-label={`Show ${name}`}
                  aria-pressed={selected === index}
                  onClick={() => setSelected(index)}
                  style={{ left: marker[0] + "%", top: marker[1] + "%" }}
                  className="group absolute grid size-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-white sm:size-11"
                >
                  <span className="text-brand-950 grid size-7 place-items-center rounded-full bg-white text-xs font-bold shadow-lg ring-4 ring-black/20 transition group-hover:scale-110 group-aria-pressed:bg-emerald-300 group-aria-pressed:ring-emerald-200/50 motion-reduce:transition-none sm:size-9 sm:text-sm">
                    {number(index)}
                  </span>
                </ButtonControl>
              ),
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-4 p-5 sm:p-7 lg:p-5 xl:gap-6 xl:p-8">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-3 font-mono text-sm tabular-nums">
              {number(selected)} <span className="h-px w-12 bg-white/35" />{" "}
              <span className="text-white/65">{number(items.length - 1)}</span>
            </span>
            {items.length > 1 && (
              <div className="flex gap-2">
                {[-1, 1].map((delta) => {
                  const Icon = delta === 1 ? ArrowRight : ArrowLeft;
                  return (
                    <ButtonControl
                      key={delta}
                      type="button"
                      aria-label={
                        delta === 1 ? "Next product" : "Previous product"
                      }
                      onClick={() => move(delta)}
                      className="grid size-11 cursor-pointer place-items-center rounded-full border border-white/35 transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <Icon aria-hidden className="size-5" />
                    </ButtonControl>
                  );
                })}
              </div>
            )}
          </div>
          {active.thumbnail && (
            <div className="relative min-h-36 flex-1 overflow-hidden rounded-xl bg-white sm:min-h-52 lg:min-h-32">
              <Image
                key={active.slug}
                src={active.thumbnail}
                alt={active.name}
                fill
                sizes="(min-width:1024px) 30vw, 90vw"
                className="object-contain p-3"
              />
            </div>
          )}
          <div aria-live="polite" aria-atomic="true">
            <p className="type-eyebrow text-emerald-300">{active.label}</p>
            <h3 className="mt-2 text-2xl leading-tight font-medium xl:text-3xl">
              {active.name}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/75 xl:text-base">
              {active.summary}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <PrimaryButton
              inverse
              asChild
              className="min-h-11 flex-1 px-3 whitespace-nowrap"
            >
              <Link href={routes.product(active.slug)}>
                View product <ArrowRight aria-hidden className="size-4" />
              </Link>
            </PrimaryButton>
            <SaveButton inverse slug={active.slug} title={active.name} />
          </div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {items.map((item, index) => (
          <ButtonControl
            key={item.slug}
            type="button"
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
            className="group border-line hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent-light flex cursor-pointer items-center gap-2 rounded-xl border bg-white p-2 text-left transition-colors sm:gap-3 sm:p-3"
          >
            {item.thumbnail && (
              <Image
                src={item.thumbnail}
                alt=""
                width={56}
                height={56}
                className="hidden size-12 shrink-0 rounded-md bg-white object-contain sm:block"
              />
            )}
            <span>
              <span className="text-accent block font-mono text-xs">
                {number(index)}
              </span>
              <span className="mt-1 block text-sm leading-tight font-semibold">
                {item.name}
              </span>
            </span>
          </ButtonControl>
        ))}
      </div>
    </div>
  );
}
