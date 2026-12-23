"use client";

import Image from "next/image";
import Link from "@/components/navigation/page-link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import {
  ButtonControl,
  PrimaryButton,
  SecondaryButton,
} from "@/components/ui/button";
import { routes } from "@/lib/routes";

const scenes = [
  {
    label: "Workplaces",
    room: "Executive briefing centre",
    slug: "executive-briefing-centre",
    alt: "A meeting room with a shared display facing the conference table",
  },
  {
    label: "Education",
    room: "Lecture theatre",
    slug: "lecture-theatre",
    alt: "Tiered seating facing the teaching wall in a lecture theatre",
  },
  {
    label: "Control rooms",
    room: "Command centre",
    slug: "command-centre",
    alt: "Operator workstations arranged around a shared video wall",
  },
];

export function HomeHero({
  title,
  description,
}: {
  title?: string;
  description?: string;
}) {
  const [index, setIndex] = useState(0);
  const scene = scenes[index];
  return (
    <section
      aria-labelledby="home-title"
      className="bg-brand-950 relative isolate flex min-h-[clamp(40rem,88svh,66rem)] flex-col justify-end overflow-hidden text-white"
    >
      {scenes.map(({ slug, alt }, i) => (
        <Image
          key={slug}
          src={`/media/spaces/generated/${slug}.png`}
          fill
          priority={i === 0}
          sizes="(max-width: 768px) 1050px, 100vw"
          alt={alt}
          aria-hidden={index !== i}
          className={`-z-30 object-cover object-[70%_center] motion-safe:transition-opacity motion-safe:duration-700 ${index === i ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,rgba(3,14,12,.82),rgba(3,14,12,.08)_25%,rgba(3,14,12,.22)_47%,rgba(3,14,12,.94))]" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#031512]/90 via-[#031512]/45 to-transparent max-md:bg-[linear-gradient(0deg,#031512_5%,rgba(3,21,18,.75)_48%,transparent_85%)]" />
      <div className="mx-auto flex w-[90%] flex-1 flex-col justify-center pt-36 pb-14 max-md:justify-end max-md:pt-52 max-md:pb-8">
        <p className="type-eyebrow flex items-center gap-3 text-[#beefd9] before:h-px before:w-9 before:bg-current">
          ONESPACE Technology Furniture
        </p>
        <h1
          id="home-title"
          className="mt-6 max-w-[14ch] text-[clamp(2.65rem,6.45vw,8rem)] leading-[1.01] font-semibold tracking-[-.06em]"
        >
          {title || (
            <>
              Technology, <br />
              built into <em className="text-[#beefd9]">the space.</em>
            </>
          )}
        </h1>
        <p className="mt-6 max-w-[47ch] text-base leading-relaxed text-white/90 lg:text-xl">
          {description ||
            "We design furniture for classrooms, workplaces and control rooms, positioning screens for a clear view and keeping connections within reach."}
        </p>
        <div className="mt-8 flex flex-wrap gap-3 max-sm:[&>a]:px-3 max-sm:[&>a]:text-[13px]">
          <PrimaryButton asChild inverse>
            <Link href={routes.products}>
              Explore products <ArrowRight size={16} />
            </Link>
          </PrimaryButton>
          <SecondaryButton asChild inverse>
            <Link href={routes.designSupport}>Plan a space</Link>
          </SecondaryButton>
        </div>
      </div>
      <div className="mx-auto flex w-[90%] flex-wrap items-center justify-between gap-x-8 border-t border-white/30 pb-4 md:pb-0">
        <div
          role="group"
          aria-label="Preview a space"
          className="flex w-full justify-between gap-2 md:w-auto md:gap-12"
        >
          {scenes.map(({ label, slug }, i) => (
            <ButtonControl
              type="button"
              key={slug}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
              className="-mt-px min-h-14 cursor-pointer border-t-2 border-transparent text-xs font-medium text-white/75 hover:text-white aria-pressed:border-[#85e5c3] aria-pressed:text-white md:min-h-20 md:text-base"
            >
              <span className="mr-3 hidden font-mono text-xs opacity-70 md:inline">
                0{i + 1}
              </span>
              {label}
            </ButtonControl>
          ))}
        </div>
        <div aria-live="polite">
          <Link
            href={routes.space(scene.slug)}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#beefd9] hover:underline"
          >
            {scene.room}
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
