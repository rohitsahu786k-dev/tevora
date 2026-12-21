"use client";

import { ButtonControl } from "@/components/ui/button";
import Image from "next/image";
import { ArrowUpRight, Check, Layers, Rotate3d } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ShowcaseModel } from "@/content/product-3d";
import { cn } from "@/lib/utils";
import { CardRail } from "./card-rail";
import { Reveal } from "./reveal";
import { useSelectedModel } from "./variant-store";

const ease = [0.16, 1, 0.3, 1] as const;

export type EditorialStoryItem = {
  title: string;
  topic: string;
  body: string;
  note?: string;
  media: string;
  alt: string;
  /** "photo" for full-bleed architectural photography, "studio" for product renders. */
  mediaMode?: "photo" | "studio" | "cutout";
};

/* ── Sticky Scroll Product Storytelling ─────────────────────────────── */

export function StickyFeatureStory({
  productName,
  items,
}: {
  productName: string;
  items: EditorialStoryItem[];
}) {
  const [active, setActive] = useState(0);
  const chapterRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const nodes = chapterRefs.current.filter((node): node is HTMLLIElement =>
      Boolean(node),
    );
    if (!nodes.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          const idx = Number((visible.target as HTMLElement).dataset.index);
          if (Number.isFinite(idx)) setActive(idx);
        }
      },
      { rootMargin: "-28% 0px -42% 0px", threshold: [0.2, 0.5, 0.8] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [items.length]);

  if (!items.length) return null;
  const current = items[active] ?? items[0]!;

  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="scroll-mt-32 border-t border-black/[0.06] bg-white py-24 text-[#111816] md:py-36"
    >
      <div className="site-content">
        <Reveal className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#2f7968] uppercase">
            Engineered Experience
          </p>
          <h2
            id="features-title"
            className="mt-3 text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.98] font-semibold tracking-[-0.035em] text-balance"
          >
            Technology, built into {productName}.
          </h2>
        </Reveal>

        {/* Desktop sticky narrative + mobile stacked editorial chapters */}
        <div className="mt-16 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          {/* Sticky visual stage (desktop) */}
          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-36">
              <div className="relative aspect-[16/11] overflow-hidden rounded-[2rem] border border-black/[0.06] bg-[#f4f5f4]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${active}-${current.media}`}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.985 }}
                    transition={{ duration: 0.65, ease }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={current.media}
                      alt={current.alt}
                      fill
                      sizes="(min-width:1024px) 56vw, 100vw"
                      className={cn(
                        current.mediaMode === "photo"
                          ? "object-cover"
                          : current.mediaMode === "cutout"
                            ? "object-contain p-10"
                            : "object-contain p-8 mix-blend-multiply",
                      )}
                    />
                    {current.mediaMode === "photo" && (
                      <div
                        aria-hidden
                        className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                      />
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Caption & progress bar overlay */}
                <div className="absolute inset-x-5 bottom-5 z-10 flex items-center justify-between gap-4">
                  <span
                    className={cn(
                      "rounded-full px-3.5 py-1.5 font-mono text-xs font-medium backdrop-blur-md",
                      current.mediaMode === "photo"
                        ? "border border-white/15 bg-black/50 text-white"
                        : "border border-black/5 bg-white/90 text-[#111816]",
                    )}
                  >
                    {String(active + 1).padStart(2, "0")} /{" "}
                    {String(items.length).padStart(2, "0")} · {current.topic}
                  </span>
                  <div className="flex items-center gap-1.5" aria-hidden>
                    {items.map((item, idx) => (
                      <ButtonControl
                        key={item.title}
                        type="button"
                        tabIndex={-1}
                        onClick={() => setActive(idx)}
                        className={cn(
                          "h-1.5 rounded-full transition-all duration-300",
                          idx === active
                            ? "w-8 bg-[#2f7968]"
                            : current.mediaMode === "photo"
                              ? "w-2 bg-white/45 hover:bg-white/75"
                              : "w-2 bg-black/20 hover:bg-black/40",
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scrolling chapters */}
          <ol className="space-y-12 lg:col-span-5 lg:space-y-0">
            {items.map((item, index) => {
              const isActive = index === active;
              return (
                <li
                  key={item.title}
                  ref={(node) => {
                    chapterRefs.current[index] = node;
                  }}
                  data-index={index}
                  onMouseEnter={() => setActive(index)}
                  className={cn(
                    "border-t border-black/[0.08] pt-8 transition-opacity duration-500 lg:flex lg:min-h-[24rem] lg:flex-col lg:justify-center lg:py-12 lg:last:border-b",
                    isActive
                      ? "lg:opacity-100"
                      : "lg:opacity-45 lg:hover:opacity-80",
                  )}
                >
                  {/* Mobile media frame */}
                  <div className="relative mb-6 aspect-[16/10] overflow-hidden rounded-[1.5rem] border border-black/[0.06] bg-[#f4f5f4] lg:hidden">
                    <Image
                      src={item.media}
                      alt={item.alt}
                      fill
                      sizes="100vw"
                      className={cn(
                        item.mediaMode === "photo"
                          ? "object-cover"
                          : item.mediaMode === "cutout"
                            ? "object-contain p-6"
                            : "object-contain p-6 mix-blend-multiply",
                      )}
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "h-px transition-all duration-300",
                        isActive ? "w-7 bg-[#2f7968]" : "w-3 bg-black/20",
                      )}
                    />
                    <p className="font-mono text-xs font-semibold tracking-[0.12em] text-[#2f7968] uppercase">
                      {String(index + 1).padStart(2, "0")} · {item.topic}
                    </p>
                  </div>

                  <h3 className="mt-4 text-[clamp(1.65rem,2.6vw,2.35rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-balance">
                    {item.title}
                  </h3>
                  <p className="mt-4 text-lg leading-relaxed text-[#56605c]">
                    {item.body}
                  </p>
                  {item.note && (
                    <p className="mt-6 flex gap-3 border-l-2 border-[#2f7968] pl-4 text-sm leading-relaxed text-[#45504c]">
                      <Check
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0 text-[#2f7968]"
                      />
                      {item.note}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ── Engineering Orthographic Blueprint & Craftsmanship ─────────────── */

function modelCards(model: ShowcaseModel) {
  return model.details.flatMap(({ hotspotId, src }) => {
    const spot = model.hotspots.find((item) => item.id === hotspotId);
    if (!spot) return [];
    return [
      {
        eyebrow: model.name,
        title: spot.title,
        copy: spot.description,
        src: spot.image || src,
        alt: spot.imageAlt || [model.name, spot.title].join(", "),
      },
    ];
  });
}

const elevationKeys = ["front", "side", "top", "rear"] as const;

export function EngineeringBlueprintSection({
  productSlug,
  productName,
  models,
  stories,
  defaultModelId,
}: {
  productSlug: string;
  productName: string;
  stories: EditorialStoryItem[];
  models: ShowcaseModel[];
  defaultModelId: string | null;
}) {
  const [selectedId] = useSelectedModel(productSlug, defaultModelId ?? "");
  const activeModel =
    models.find((item) => item.id === selectedId) ?? models[0] ?? null;

  const craftCards = stories.length
    ? stories.map((story) => ({
        eyebrow: story.topic,
        title: story.title,
        copy: story.body,
        src: story.media,
        alt: story.alt,
      }))
    : activeModel
      ? modelCards(activeModel)
      : [];
  const [activeKey, setActiveKey] =
    useState<(typeof elevationKeys)[number]>("front");

  const elevations = activeModel
    ? elevationKeys
        .map((key) => activeModel.views.find((v) => v.key === key))
        .filter((v): v is NonNullable<typeof v> => Boolean(v))
    : [];
  const currentView =
    elevations.find((v) => v.key === activeKey) ?? elevations[0] ?? null;

  return (
    <section
      id="engineering"
      aria-labelledby="engineering-title"
      className="relative isolate scroll-mt-32 overflow-hidden bg-[#080d0c] py-24 text-white md:py-32"
    >
      {/* Subtle architectural drafting grid background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(55%_45%_at_50%_20%,rgb(47_121_104/0.24),transparent_72%)]"
      />

      <div className="site-content">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#6ee7b7] uppercase">
              Engineering & Craft
            </p>
            <h2
              id="engineering-title"
              className="mt-3 text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.98] font-semibold tracking-[-0.035em] text-balance"
            >
              {currentView
                ? "Precision from every elevation."
                : "Design details."}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-white/60">
              {currentView && activeModel
                ? `Explore the front, side, top and rear views of ${activeModel.name}${activeModel.id === productSlug ? "." : ", a representative model for this range."}`
                : `A closer look at the ${productName}.`}
            </p>
          </Reveal>

          {elevations.length > 0 && (
            <div
              role="tablist"
              aria-label="Orthographic engineering views"
              className="inline-flex flex-wrap gap-1 self-start rounded-full border border-white/10 bg-white/[0.04] p-1 lg:self-auto"
            >
              {elevations.map((view) => {
                const selected = currentView?.key === view.key;
                return (
                  <ButtonControl
                    key={view.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() =>
                      setActiveKey(view.key as (typeof elevationKeys)[number])
                    }
                    className={cn(
                      "relative min-h-9 rounded-full px-4 text-xs font-semibold transition-colors",
                      selected
                        ? "text-[#080d0c]"
                        : "text-white/65 hover:text-white",
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId="blueprint-tab-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-0 -z-10 rounded-full bg-white"
                      />
                    )}
                    {view.label}
                  </ButtonControl>
                );
              })}
            </div>
          )}
        </div>

        {/* Orthographic Blueprint Viewer (when 3D elevations exist) */}
        {activeModel && currentView && (
          <div className="relative mt-10 overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.025] p-6 backdrop-blur-sm md:p-10">
            {/* Corner technical registration hairlines */}
            <div
              aria-hidden
              className="pointer-events-none absolute top-5 left-5 flex items-center gap-2 font-mono text-[11px] tracking-widest text-white/45 uppercase"
            >
              <Layers className="size-3.5 text-[#6ee7b7]" />
              <span>
                {activeModel.name} · {currentView.label} Elevation
              </span>
            </div>
            <div
              aria-hidden
              className="pointer-events-none absolute top-5 right-5 hidden font-mono text-[11px] tracking-widest text-white/35 uppercase sm:block"
            >
              Dimensions confirmed per project
            </div>

            <div className="relative mx-auto mt-8 h-[clamp(220px,38vw,440px)] max-w-4xl">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${activeModel.id}-${currentView.key}`}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.45, ease }}
                  className="absolute inset-0"
                >
                  <Image
                    src={currentView.src}
                    alt={`${activeModel.name} — ${currentView.label.toLowerCase()} engineering view`}
                    fill
                    sizes="(min-width:1024px) 80vw, 100vw"
                    className="object-contain drop-shadow-[0_28px_48px_rgb(0_0_0/0.6)]"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom architectural datum line */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 font-mono text-xs text-white/50">
              <span>{activeModel.kind}</span>
              <span>
                {activeModel.hotspots.length} inspectable zones in 3D Studio
              </span>
            </div>
          </div>
        )}

        {/* 3-Card Material & Craftsmanship Editorial Strip */}
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {craftCards.map((card, index) => (
            <Reveal
              key={card.title + index}
              delay={index * 0.08}
              className="group overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.03]"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-b from-[#e4eae8] to-[#c5cfcc]">
                <Image
                  src={card.src}
                  alt={card.alt}
                  fill
                  sizes="(min-width:768px) 32vw, 100vw"
                  className={
                    stories.length
                      ? "object-contain p-4"
                      : "object-contain drop-shadow-[0_8px_10px_rgb(10_28_23/0.18)]"
                  }
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-[#080d0c]/15 via-transparent to-transparent"
                />
              </div>
              <div className="p-6">
                <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#6ee7b7] uppercase">
                  {card.eyebrow}
                </p>
                <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-white">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/60">
                  {card.copy}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Side-by-Side Representative Model Comparison ───────────────────── */

export function ModelComparisonStrip({
  productSlug,
  models,
  defaultModelId,
}: {
  productSlug: string;
  models: ShowcaseModel[];
  defaultModelId: string | null;
}) {
  const [selectedId, select] = useSelectedModel(
    productSlug,
    defaultModelId ?? "",
  );

  if (models.length < 2) return null;

  const inspectModel = (id: string) => {
    select(id);
    const el = document.getElementById("design");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      aria-labelledby="compare-models-title"
      className="border-t border-black/[0.06] bg-[#f7f8f7] py-24 text-[#111816] md:py-32"
    >
      <div className="site-content">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#2f7968] uppercase">
            Compare Representative Architectures
          </p>
          <h2
            id="compare-models-title"
            className="mt-3 text-[clamp(2rem,4.5vw,3.6rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance"
          >
            Choose the console geometry that fits your room.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-[#56605c]">
            Compare representative 3D configurations side by side, then launch
            any model directly into the interactive studio.
          </p>
        </Reveal>

        <CardRail
          label="Compare 3D models"
          className="mx-3 mt-12 md:mx-0"
          autoScroll
          offsetControls
          showPlaybackControl={false}
        >
          {models.map((item) => {
            const isSelected = item.id === (selectedId || defaultModelId);
            return (
              <li
                key={item.id}
                className={cn(
                  "flex w-[84%] shrink-0 flex-col rounded-[1.75rem] bg-white p-5 transition-colors duration-300 ring-inset sm:w-[46%] lg:w-[30%] xl:w-[24%]",
                  isSelected
                    ? "shadow-[0_20px_50px_rgb(17_24_22/0.09)] ring-2 ring-[#2f7968]"
                    : "ring-1 ring-black/[0.07] hover:ring-[#2f7968]/40",
                )}
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-[#f4f5f4]">
                  <Image
                    src={item.studio}
                    alt={`${item.name} — ${item.kind}`}
                    fill
                    draggable={false}
                    sizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 90vw"
                    className="object-contain p-3"
                  />
                  {isSelected && (
                    <span className="absolute top-3 left-3 rounded-full bg-[#2f7968] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-white uppercase">
                      Active
                    </span>
                  )}
                </div>

                <div className="mt-5 flex-1">
                  <p className="font-mono text-xs font-semibold tracking-wider text-[#2f7968] uppercase">
                    {item.name}
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-[#111816]">
                    {item.kind}
                  </h3>
                  <ul className="mt-4 space-y-2 border-t border-black/[0.06] pt-4 text-xs text-[#56605c]">
                    {item.hotspots.slice(0, 3).map((hs) => (
                      <li key={hs.id} className="flex items-start gap-2">
                        <Check
                          aria-hidden
                          className="mt-0.5 size-3.5 shrink-0 text-[#2f7968]"
                        />
                        <span>{hs.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <ButtonControl
                  type="button"
                  onClick={() => inspectModel(item.id)}
                  className={cn(
                    "mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors",
                    isSelected
                      ? "bg-[#111816] text-white hover:bg-[#2f7968]"
                      : "bg-[#f4f5f4] text-[#111816] hover:bg-[#111816] hover:text-white",
                  )}
                >
                  <Rotate3d aria-hidden className="size-3.5" />
                  {isSelected ? "View in 3D Studio" : `Switch to ${item.name}`}
                  <ArrowUpRight aria-hidden className="size-3.5" />
                </ButtonControl>
              </li>
            );
          })}
        </CardRail>
      </div>
    </section>
  );
}
