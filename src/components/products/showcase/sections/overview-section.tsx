import { Cpu, Users, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "../reveal";
import {
  DesignedForCarousel,
  type DesignedForLink,
} from "./designed-for-carousel";

const icons = [Users, Cpu, Wrench];

/**
 * Product Overview section — editorial manifesto statement, structured
 * architectural pillars, and the Designed For logo carousel.
 * Used exclusively on the single product page.
 */
export function OverviewSection({
  statement,
  pillars,
  links,
}: {
  statement: string;
  pillars: { label: string; copy: string }[];
  links: DesignedForLink[];
}) {
  if (!statement.trim() && !pillars.length && !links.length) return null;

  return (
    <section
      id="overview"
      aria-labelledby="overview-title"
      className="scroll-mt-32 bg-[#fafbfa] py-24 text-[#111816] md:py-32"
    >
      <div className="site-content">
        {/* Editorial statement header */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-9">
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px w-8 bg-[#2f7968]" />
              <h2
                id="overview-title"
                className="text-xs font-semibold tracking-[0.16em] text-[#2f7968] uppercase"
              >
                Overview
              </h2>
            </div>
            <p className="mt-5 text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.032em] text-balance text-[#111816]">
              {statement}
            </p>
          </Reveal>
          <Reveal
            delay={0.08}
            className="hidden lg:col-span-3 lg:flex lg:justify-end"
          >
            <div className="border-l-2 border-[#2f7968]/35 pl-4 text-xs leading-relaxed text-[#5c6460]">
              <span className="block font-mono font-semibold tracking-wider text-[#111816] uppercase">
                Architecture-First
              </span>
              Coordinated furniture, AV infrastructure and service access in one
              planned system.
            </div>
          </Reveal>
        </div>

        {/* Structured architectural pillar cards */}
        {pillars.length > 0 && (
          <div
            className={cn(
              "mt-14 grid gap-5 md:mt-16",
              pillars.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3",
            )}
          >
            {pillars.map((pillar, index) => {
              const Icon = icons[index % icons.length]!;
              return (
                <Reveal
                  key={pillar.label}
                  delay={index * 0.08}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] border border-black/[0.07] bg-white p-7 shadow-[0_6px_24px_rgb(17_24_22/0.03)] transition-shadow duration-300 hover:shadow-[0_18px_44px_rgb(17_24_22/0.07)] md:p-9"
                >
                  <div
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#2f7968] via-[#2f7968]/40 to-transparent opacity-70"
                  />
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span
                        aria-hidden
                        className="grid size-12 place-items-center rounded-2xl border border-[#2f7968]/15 bg-[#f2f7f5] text-[#2f7968]"
                      >
                        <Icon className="size-5" strokeWidth={1.7} />
                      </span>
                      <span className="font-mono text-xs font-semibold tracking-widest text-[#88918d]">
                        0{index + 1}
                      </span>
                    </div>
                    <h3 className="mt-7 text-xl font-semibold tracking-tight text-[#111816]">
                      {pillar.label}
                    </h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-[#56605c]">
                      {pillar.copy}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}

        {/* Designed For logo carousel */}
        <DesignedForCarousel links={links} />
      </div>
    </section>
  );
}
