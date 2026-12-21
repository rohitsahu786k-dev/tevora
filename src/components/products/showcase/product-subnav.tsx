"use client";

import { PrimaryButton } from "@/components/ui/button";
import { SaveButton } from "../saved";
import { QuoteRequestTrigger } from "@/components/products/quote-request-modal";
import { motion, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useSelectedModel } from "./variant-store";

export type SubnavLink = { id: string; label: string };

/**
 * Sticky in-page navigation (Overview, 3D, Engineering, Features, Specs, ...).
 * Features a gliding active-section indicator, hairline reading progress bar,
 * live selected-model readout, and always-in-reach quote CTA.
 */
export function ProductSubnav({
  productSlug,
  accessory,
  productName,
  links,
  modelNames,
  defaultModelId,
}: {
  productSlug?: string;
  accessory?: boolean;
  productName: string;
  links: SubnavLink[];
  modelNames?: Record<string, string>;
  defaultModelId?: string | null;
}) {
  const [active, setActive] = useState<string | null>(null);
  const [top, setTop] = useState(64);
  const [selectedModelId] = useSelectedModel(
    productSlug ?? "",
    defaultModelId ?? "",
  );
  const activeModelName =
    modelNames && selectedModelId ? modelNames[selectedModelId] : null;

  const { scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  // Sit directly under the site header, whatever height it currently has.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>("body header");
    if (!header) return;
    const update = () =>
      setTop(
        getComputedStyle(header).position === "fixed" ||
          getComputedStyle(header).position === "sticky"
          ? Math.round(header.getBoundingClientRect().height)
          : 0,
      );
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sections = links
      .map((link) => document.getElementById(link.id))
      .filter((item): item is HTMLElement => Boolean(item));
    if (!sections.length) return;
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) =>
          visible.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRatio : 0,
          ),
        );
        let best: string | null = null;
        let ratio = 0;
        visible.forEach((value, id) => {
          if (value > ratio) {
            ratio = value;
            best = id;
          }
        });
        setActive(best);
      },
      { rootMargin: "-120px 0px -45% 0px", threshold: [0, 0.1, 0.3, 0.6] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [links]);

  return (
    <nav
      aria-label={`${productName} sections`}
      style={{ top }}
      className="sticky z-30 border-y border-black/[0.06] bg-white/85 text-[#111816] backdrop-blur-xl backdrop-saturate-150"
    >
      <div className="site-content flex min-h-14 items-center gap-4">
        <div className="hidden shrink-0 items-center gap-2.5 sm:flex">
          <p className="text-base font-semibold tracking-tight">
            {productName}
          </p>
          {activeModelName && (
            <span className="rounded-full bg-[#f4f5f4] px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wide text-[#4e5854]">
              {activeModelName}
            </span>
          )}
        </div>
        <ul className="-mx-1 flex min-w-0 flex-1 [scrollbar-width:none] items-center gap-0.5 overflow-x-auto sm:justify-end [&::-webkit-scrollbar]:hidden">
          {links.map((link) => {
            const isActive = active === link.id;
            return (
              <li key={link.id} className="shrink-0">
                <a
                  href={`#${link.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "relative inline-flex min-h-11 items-center px-3 text-[13px] font-medium transition-colors",
                    isActive
                      ? "text-[#111816]"
                      : "text-[#68706c] hover:text-[#111816]",
                  )}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="subnav-active-indicator"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 36,
                      }}
                      className="absolute inset-x-3 bottom-1.5 h-[2px] rounded-full bg-[#2f7968]"
                    />
                  )}
                </a>
              </li>
            );
          })}
        </ul>
        {productSlug && (
          <div className="hidden lg:block">
            <SaveButton
              accessory={accessory}
              variant={accessory ? selectedModelId : undefined}
              slug={productSlug}
              title={productName}
            />
          </div>
        )}
        <PrimaryButton
          asChild
          className="hidden min-h-9 shrink-0 px-4 text-[13px] md:inline-flex"
        >
          <QuoteRequestTrigger>Request a quote</QuoteRequestTrigger>
        </PrimaryButton>
      </div>
      {/* Hairline scroll progress bar */}
      <motion.div
        aria-hidden
        style={{ scaleX: progressScale }}
        className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[#2f7968]/80"
      />
    </nav>
  );
}
