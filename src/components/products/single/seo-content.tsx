"use client";

import { ButtonControl } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

export function SeoContent({
  title,
  paragraphs,
}: {
  title: string;
  paragraphs: string[];
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      id="seo-content"
      aria-labelledby="seo-title"
      className="site-content scroll-mt-24 bg-white py-10 md:py-14"
    >
      <h2
        id="seo-title"
        className="text-brand-900 text-2xl font-semibold tracking-tight md:text-3xl"
      >
        {title}
      </h2>
      <div className="relative mt-4">
        <div
          id="seo-copy"
          className={`text-ink-muted text-base leading-7 ${expanded ? "space-y-4" : "max-h-[4lh] overflow-hidden"}`}
        >
          {paragraphs.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </div>
        {!expanded && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-white to-transparent"
          />
        )}
      </div>
      <ButtonControl
        type="button"
        aria-controls="seo-copy"
        aria-expanded={expanded}
        onClick={(event) => {
          if (expanded && event.currentTarget.getBoundingClientRect().top > 0) {
            const section = event.currentTarget.closest("section");
            if (section && section.getBoundingClientRect().top < 0)
              section.scrollIntoView({ block: "start" });
          }
          setExpanded(!expanded);
        }}
        className="text-accent hover:text-brand-900 relative mt-2 flex min-h-11 items-center gap-2 bg-white pr-5 text-sm font-semibold shadow-[0_-8px_18px_8px_white]"
      >
        {expanded ? "Read less" : "Read more"}
        <ChevronDown
          aria-hidden
          size={17}
          className={expanded ? "rotate-180" : ""}
        />
      </ButtonControl>
    </section>
  );
}
