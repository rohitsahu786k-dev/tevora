import Image from "next/image";
import Link from "next/link";
import {
  Accessibility,
  ArrowRight,
  ArrowUpRight,
  Cable,
  Camera,
  Fan,
  Layers,
  Monitor,
  Move,
  Plug,
  Server,
  ShieldCheck,
  Speaker,
  Waypoints,
  type LucideIcon,
} from "lucide-react";
import { accessoryConceptMediaBySlug } from "@/content/media";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import type { Accessory } from "@/types/content";
import { CardRail } from "../card-rail";
import { sectionKickerClass, sectionTitleClass } from "./types";

const accessoryIcons: Record<string, LucideIcon> = {
  "display-mounting": Monitor,
  "camera-mounting": Camera,
  "soundbar-mounting": Speaker,
  "device-shelves": Layers,
  "rack-integration": Server,
  power: Plug,
  connectivity: Cable,
  "cable-management": Waypoints,
  mobility: Move,
  security: ShieldCheck,
  accessibility: Accessibility,
  "equipment-cooling": Fan,
};

function AccessoryIcon({ slug }: { slug: string }) {
  const Icon = accessoryIcons[slug] ?? Layers;
  return <Icon className="size-8" strokeWidth={1.5} />;
}

/**
 * Compatible Accessories horizontal carousel section.
 * Used exclusively on the single product page.
 */
export function AccessoryRail({
  accessories,
  paired,
}: {
  accessories: Accessory[];
  paired: ReadonlySet<string>;
}) {
  if (!accessories.length) return null;
  const ordered = [...accessories].sort(
    (a, b) => Number(paired.has(b.slug)) - Number(paired.has(a.slug)),
  );
  return (
    <section
      id="accessories"
      aria-labelledby="accessories-title"
      className="scroll-mt-32 bg-white py-24 text-[#111816] md:py-32"
    >
      <div className="site-content">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className={sectionKickerClass}>Accessories</p>
            <h2 id="accessories-title" className={cn(sectionTitleClass, "mt-3")}>
              Make it yours.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-[#56605c]">
              Accessory groups adapt the product to displays, cameras, power,
              cable routing, mobility and service needs.
            </p>
          </div>
          <Link
            href={routes.accessories as never}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-sm font-semibold text-[#2f7968] hover:underline md:self-auto"
          >
            All accessories <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <CardRail label="Accessories" className="mt-12">
          {ordered.map((accessory) => {
            const concept = accessoryConceptMediaBySlug[accessory.slug];
            const image =
              accessory.heroMedia?.image ??
              (concept?.kind === "image"
                ? { src: concept.src, alt: concept.alt }
                : null);
            const isPaired = paired.has(accessory.slug);
            return (
              <li
                key={accessory.slug}
                className="w-[78vw] max-w-[19rem] shrink-0"
              >
                <Link
                  href={routes.accessory(accessory.slug) as never}
                  draggable={false}
                  className="group flex h-full flex-col rounded-[1.75rem] bg-white p-3 ring-1 ring-black/[0.07] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_rgb(17_24_22/0.10)]"
                >
                  <span className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[1.25rem] border border-black/[0.05] bg-white">
                    {image ? (
                      <Image
                        src={image.src}
                        alt={image.alt}
                        fill
                        sizes="300px"
                        draggable={false}
                        className="object-contain p-2.5 transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <span
                        aria-hidden
                        className="grid size-20 place-items-center rounded-full bg-[#f5f6f5] text-[#2f7968] transition-transform duration-500 group-hover:scale-110"
                      >
                        <AccessoryIcon slug={accessory.slug} />
                      </span>
                    )}
                    {isPaired && (
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-[#111816]/90 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white backdrop-blur-sm">
                        Commonly paired
                      </span>
                    )}
                  </span>
                  <span className="mt-5 flex items-start justify-between gap-3 px-1">
                    <span className="text-lg font-semibold tracking-tight">
                      {accessory.name}
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="mt-1 size-4 shrink-0 text-[#2f7968] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                  {accessory.descriptor && (
                    <span className="mt-2 line-clamp-3 px-1 pb-1 text-sm leading-relaxed text-[#5b625f]">
                      {accessory.descriptor}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </CardRail>
        <p className="mt-6 text-sm text-[#68706c]">
          Fit and compatibility are confirmed against the selected equipment and
          installation conditions during project review.
        </p>
      </div>
    </section>
  );
}
