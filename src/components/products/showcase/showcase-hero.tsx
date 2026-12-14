"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, Rotate3d } from "lucide-react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";
import { QuoteRequestTrigger } from "@/components/products/quote-request-modal";
import { useSelectedModel } from "./variant-store";

export type HeroModel = {
  id: string;
  name: string;
  kind: string;
  /** Tightly framed studio render shown in the hero. */
  studio: string;
};

export type HeroStat = { value: string; label: string };

const ease = [0.16, 1, 0.3, 1] as const;

// Identical props on server and client; MotionConfig (reducedMotion="user")
// drops the movement for people who ask for reduced motion.
const enter = (delay: number) => ({
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.85, delay, ease },
});

export function ShowcaseHero({
  productSlug,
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
  productName: string;
  eyebrow: string;
  descriptor: string;
  breadcrumbs: ReactNode;
  models: HeroModel[];
  defaultModelId: string | null;
  image: { src: string; alt: string };
  stats: HeroStat[];
  configureHref?: string;
  brochureHref?: string;
  /** Local models are representative of the range, so say so. */
  representative: boolean;
  /** Shared-element (view transition) name, matching the product cards. */
  stageStyle?: CSSProperties;
}) {
  const reduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // Subtle Apple-style scroll parallax & scale on the product stage.
  const stageY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -36]);
  const stageScale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, reduced ? 1 : 1.045],
  );

  const [selectedId, select] = useSelectedModel(
    productSlug,
    defaultModelId ?? "",
  );
  const active =
    models.find((item) => item.id === selectedId) ?? models[0] ?? null;
  const shot = active
    ? {
        key: active.id,
        src: active.studio,
        alt: `${active.name} — ${active.kind.toLowerCase()}`,
      }
    : { key: "image", src: image.src, alt: image.alt };

  return (
    <section
      ref={heroRef}
      aria-labelledby="product-title"
      className="relative isolate overflow-hidden bg-white text-[#111816]"
    >
      {/* Subtle architectural cyclorama studio wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[85%] bg-[radial-gradient(65%_50%_at_50%_58%,rgb(47_121_104/0.055),transparent_72%)]"
      />

      <div className="site-content relative pt-4 pb-14 [--text-muted:#6e6e73] [--text:#111816] md:pt-5 md:pb-20">
        {breadcrumbs}

        <div className="mx-auto mt-5 max-w-4xl text-center md:mt-7">
          <motion.p
            {...enter(0)}
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#2f7968] uppercase"
          >
            <span
              aria-hidden
              className="inline-block size-1.5 rounded-full bg-[#2f7968]"
            />
            {eyebrow}
          </motion.p>
          <motion.h1
            {...enter(0.06)}
            id="product-title"
            className="mt-3 text-[clamp(3rem,7.8vw,7.25rem)] leading-[0.92] font-semibold tracking-[-0.045em] text-balance"
          >
            {productName}
          </motion.h1>
          <motion.p
            {...enter(0.12)}
            className="mx-auto mt-4 max-w-2xl text-[clamp(1.02rem,1.4vw,1.25rem)] leading-relaxed text-[#5c6460]"
          >
            {descriptor}
          </motion.p>
          <motion.div
            {...enter(0.18)}
            className="mt-7 flex flex-wrap items-center justify-center gap-3"
          >
            <QuoteRequestTrigger
              className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[#111816] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#2f7968]"
            >
              Request a quote
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </QuoteRequestTrigger>
            {configureHref && (
              <Link
                href={configureHref as never}
                className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold text-[#111816] ring-1 ring-black/15 transition-colors ring-inset hover:border-[#2f7968] hover:bg-[#2f7968]/8 hover:text-[#2f7968] hover:ring-[#2f7968]/40"
              >
                Configure
              </Link>
            )}
            {active && (
              <a
                href="#design"
                className="inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-[15px] font-semibold text-[#2f7968] transition-colors hover:bg-[#2f7968]/8"
              >
                <Rotate3d aria-hidden className="size-4" />
                Explore in 3D
              </a>
            )}
          </motion.div>
        </div>

        {/* Large-scale product stage with scroll-linked depth */}
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.22, ease }}
          className="relative mx-auto mt-6 h-[clamp(240px,46vh,560px)] w-full max-w-[66rem] md:mt-5"
        >
          {/* Architectural studio floor contact shadow */}
          {active && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-[12%] bottom-[1%] h-[13%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(17_24_22/0.14),rgb(47_121_104/0.04)_55%,transparent)] blur-2xl"
            />
          )}

          <motion.div
            style={{ ...stageStyle, y: stageY, scale: stageScale }}
            className="absolute inset-0 will-change-transform"
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={shot.key}
                initial={{ opacity: 0, x: 32, scale: 0.985 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -32, scale: 0.985 }}
                transition={{ duration: 0.55, ease }}
                className="absolute inset-0"
              >
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  fill
                  priority
                  sizes="(min-width:1280px) 1056px, 100vw"
                  className={cn(
                    "object-contain",
                    !active && "mix-blend-multiply brightness-[1.012]",
                  )}
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Subtle floating 360° badge on desktop stage */}
          {active && (
            <a
              href="#design"
              className="group absolute right-2 bottom-2 z-10 hidden items-center gap-2 rounded-full border border-black/[0.08] bg-white/85 px-4 py-2 text-xs font-semibold text-[#111816] shadow-[0_8px_24px_rgb(17_24_22/0.08)] backdrop-blur-md transition-all hover:border-[#2f7968]/40 hover:bg-white hover:text-[#2f7968] sm:inline-flex"
            >
              <Rotate3d
                aria-hidden
                className="size-3.5 text-[#2f7968] transition-transform duration-500 group-hover:rotate-180"
              />
              <span>360° Interactive Studio</span>
            </a>
          )}
        </motion.div>

        {/* Interactive model switcher */}
        {active && (
          <div className="mt-5 flex flex-col items-center gap-3.5">
            {models.length > 1 && (
              <div
                role="radiogroup"
                aria-label="Choose a model"
                className="inline-flex max-w-full flex-wrap justify-center gap-1 rounded-full border border-black/[0.06] bg-[#f4f5f4] p-1"
              >
                {models.map((item) => {
                  const checked = item.id === active.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={checked}
                      onClick={() => select(item.id)}
                      className={cn(
                        "relative min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors sm:px-5",
                        checked
                          ? "text-[#111816]"
                          : "text-[#646d69] hover:text-[#111816]",
                      )}
                    >
                      {checked && (
                        <motion.span
                          layoutId="hero-model-pill"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 34,
                          }}
                          className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_2px_8px_rgb(17_24_22/0.10)] ring-1 ring-black/[0.05]"
                        />
                      )}
                      {item.name}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-sm">
              <span className="text-[#5c6460]">
                <span className="font-mono text-xs font-semibold tracking-wider text-[#111816] uppercase">
                  {active.name}
                </span>
                <span className="mx-2 text-black/20">/</span>
                {active.kind}
                {representative && (
                  <span className="hidden text-[#7b837f] sm:inline">
                    {" "}
                    · Representative model
                  </span>
                )}
              </span>
            </div>
          </div>
        )}

        {/* Key architecture metrics */}
        {(stats.length > 0 || brochureHref) && (
          <div className="mx-auto mt-12 max-w-5xl border-t border-black/[0.08] pt-9 md:mt-14">
            <dl
              className={cn(
                "grid grid-cols-2 gap-y-7",
                stats.length >= 4 ? "md:grid-cols-4" : "md:grid-cols-3",
              )}
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.6, delay: index * 0.06, ease }}
                  className="flex flex-col items-center px-3 text-center md:border-l md:border-black/[0.08] md:first:border-l-0"
                >
                  <dt className="order-2 mt-2 text-[13px] font-medium text-[#646d69]">
                    {stat.label}
                  </dt>
                  <dd className="order-1 font-sans text-[clamp(2rem,3.4vw,3.1rem)] leading-none font-semibold tracking-[-0.035em] text-[#111816] tabular-nums">
                    {stat.value}
                  </dd>
                </motion.div>
              ))}
            </dl>
            {brochureHref && (
              <p className="mt-9 text-center">
                <a
                  href={brochureHref}
                  download
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#2f7968] transition-colors hover:text-[#18302b] hover:underline"
                >
                  <Download aria-hidden className="size-4" />
                  Download the brochure
                </a>
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
