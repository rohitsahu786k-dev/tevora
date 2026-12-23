"use client";

import Link from "@/components/navigation/page-link";
import {
  Activity,
  ArrowUpRight,
  Building2,
  Cpu,
  GraduationCap,
  HeartPulse,
  Landmark,
  Layers,
  Monitor,
  Network,
  Presentation,
  Radio,
  Shield,
  Sliders,
  Tv,
  Users,
  type LucideIcon,
} from "lucide-react";
import { CardRail } from "../card-rail";

export type DesignedForLink = {
  href: string;
  label: string;
  kind: "Space" | "Sector";
  slug: string;
};

const iconMatchers: [RegExp, LucideIcon, string][] = [
  [/control-room|control-command/i, Sliders, "CTRL"],
  [/command|emergency/i, Activity, "CMD"],
  [/security/i, Shield, "SEC"],
  [/network/i, Network, "NOC"],
  [/broadcast|media|studio/i, Radio, "BCAST"],
  [/simulation/i, Cpu, "SIM"],
  [/government|council|court/i, Landmark, "GOV"],
  [/health/i, HeartPulse, "HLTH"],
  [/education|school|classroom|lecture|seminar|faculty|lab|library/i, GraduationCap, "EDU"],
  [/boardroom|meeting|conference|huddle|corporate|executive/i, Building2, "CORP"],
  [/collaboration|training|town-hall|auditorium|event/i, Users, "COLLAB"],
  [/presentation/i, Presentation, "PRES"],
  [/display|digital|scheduling|wayfinding|self-service|reception|public/i, Monitor, "AV"],
  [/hospitality/i, Tv, "HOSP"],
];

function resolveLogo(slug: string, label: string): { Icon: LucideIcon; code: string } {
  const haystack = `${slug} ${label}`;
  for (const [pattern, Icon, code] of iconMatchers) {
    if (pattern.test(haystack)) return { Icon, code };
  }
  return { Icon: Layers, code: "ENV" };
}

/**
 * Horizontal mouse-scrollable logo carousel for the spaces & sectors a product
 * is designed for. Used exclusively on the single product page.
 */
export function DesignedForCarousel({ links }: { links: DesignedForLink[] }) {
  if (!links.length) return null;

  return (
    <div className="mt-16 border-t border-black/[0.08] pt-12">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#2f7968] uppercase">
            Designed For
          </p>
          <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-[#111816]">
            Spaces &amp; sectors this architecture serves.
          </h3>
        </div>
        <p className="font-mono text-xs text-[#727a76]">
          {links.length} environments
        </p>
      </div>

      <CardRail label="Designed for environments" className="mt-6">
        {links.map((link) => {
          const { Icon, code } = resolveLogo(link.slug, link.label);
          return (
            <li
              key={link.href}
              className="w-[68vw] max-w-[15.5rem] shrink-0"
            >
              <Link
                href={link.href as never}
                draggable={false}
                className="group flex h-full flex-col justify-between rounded-[1.5rem] border border-black/[0.07] bg-white p-5 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#2f7968]/35 hover:shadow-[0_18px_40px_rgb(17_24_22/0.08)]"
              >
                {/* Branded domain emblem logo */}
                <div className="flex items-start justify-between gap-3">
                  <span className="relative grid size-12 place-items-center rounded-2xl border border-[#2f7968]/15 bg-[#f2f7f5] text-[#2f7968] transition-colors duration-300 group-hover:bg-[#111816] group-hover:text-[#6ee7b7]">
                    <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                  </span>
                  <span className="rounded-full bg-[#f4f5f4] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#5c6460] uppercase">
                    {code}
                  </span>
                </div>

                <div className="mt-6">
                  <span className="block font-mono text-[10px] font-semibold tracking-[0.12em] text-[#7a827e] uppercase">
                    {link.kind}
                  </span>
                  <span className="mt-1 flex items-center justify-between gap-2">
                    <span className="text-[15px] leading-snug font-semibold tracking-tight text-[#111816] transition-colors group-hover:text-[#2f7968]">
                      {link.label}
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 shrink-0 text-[#2f7968] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </CardRail>
    </div>
  );
}
