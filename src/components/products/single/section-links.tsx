"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./preview.module.css";
import preview from "@/components/layout/preview-glass.module.css";

const links = [
  ["overview", "Overview"],
  ["specs", "Specifications"],
  ["design", "3D Studio"],
  ["features", "Features"],
  ["gallery", "Gallery"],
  ["accessories", "Accessories"],
  ["space-gallery", "Spaces"],
  ["resources", "Downloads"],
  ["faq", "FAQs"],
  ["related-products", "Related products"],
  ["project-cta", "Contact"],
];

export function SectionLinks({ hidden }: { hidden: string[] }) {
  const sections = links.filter(([id]) => !hidden.includes(id));
  const strip = useRef<HTMLElement>(null);
  const [active, setActive] = useState("overview");
  const destination = useRef<string | null>(null);

  useEffect(() => {
    const nav = strip.current!;
    const targets = links.map(([id]) => document.getElementById(id));
    let frame = 0;
    let settle = 0;

    function update() {
      frame = 0;
      const line =
        nav.getBoundingClientRect().bottom + Math.min(96, innerHeight * 0.15);
      let current = "overview";
      for (const target of targets) {
        if (!target) continue;
        if (target.getBoundingClientRect().top > line) break;
        current = target.id;
      }
      if (destination.current === current) destination.current = null;
      setActive(destination.current ?? current);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function release() {
      destination.current = null;
      schedule();
    }

    function onScroll() {
      // Keep the clicked link selected while smooth scrolling past other sections.
      if (destination.current) {
        clearTimeout(settle);
        settle = window.setTimeout(release, 160);
      }
      schedule();
    }

    const observer = new ResizeObserver(schedule);
    for (const target of targets) if (target) observer.observe(target);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    schedule();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchstart", release);
    };
  }, []);

  useEffect(() => {
    const link = strip.current?.querySelector<HTMLAnchorElement>(
      'a[aria-current="location"]',
    );
    const track = link?.parentElement;
    if (!track || !link) return;
    const bounds = track.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    if (item.left < bounds.left || item.right > bounds.right) {
      track.scrollBy({
        left: item.left + item.width / 2 - bounds.left - bounds.width / 2,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
  }, [active]);

  return (
    <nav
      ref={strip}
      aria-label="On this page"
      className={`${styles.strip} ${preview.glass}`}
    >
      <div className="site-content text-brand-900 flex h-full [scrollbar-width:none] items-center justify-between gap-x-6 overflow-x-auto text-sm font-medium whitespace-nowrap">
        {sections.map(([id, label]) => (
          <a
            key={id}
            aria-current={active === id ? "location" : undefined}
            onClick={(event) => {
              if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              destination.current = id;
              setActive(id);
            }}
            href={`#${id}`}
            className="hover:text-accent flex h-full shrink-0 items-center underline-offset-4 hover:underline focus-visible:outline-offset-[-3px]"
          >
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
