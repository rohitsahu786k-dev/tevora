import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { CardRail } from "../card-rail";
import { sectionKickerClass, sectionTitleClass } from "./types";

export type RelatedItem = {
  slug: string;
  title: string;
  summary: string;
  image: { src: string; alt: string } | null;
};

/**
 * Related products within the same product family.
 * Used exclusively on the single product page.
 */
export function RelatedRange({
  familyName,
  items,
}: {
  familyName: string;
  items: RelatedItem[];
}) {
  if (!items.length) return null;
  return (
    <section
      aria-labelledby="related-title"
      className="border-t border-black/[0.06] bg-white py-24 text-[#111816] md:py-32"
    >
      <div className="site-content">
        <p className={sectionKickerClass}>{familyName}</p>
        <h2 id="related-title" className={cn(sectionTitleClass, "mt-3")}>
          Explore the range.
        </h2>
        <CardRail
          label={`${familyName} related products`}
          className="mt-12"
          autoScroll
        >
          {items.map((item) => (
            <li
              key={item.slug}
              className="w-[82vw] max-w-[22rem] shrink-0 sm:w-[44vw] lg:w-[28vw] xl:w-[23vw]"
            >
              <Link
                href={routes.product(item.slug) as never}
                className="group flex h-full flex-col rounded-[1.75rem] bg-white p-3 ring-1 ring-black/[0.07] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_rgb(17_24_22/0.10)]"
              >
                <span className="relative block aspect-square overflow-hidden rounded-[1.25rem] bg-[#f5f6f5]">
                  {item.image ? (
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      fill
                      sizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 90vw"
                      className="object-contain p-5 mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <span className="grid size-full place-items-center text-2xl font-semibold tracking-tight text-[#c4c9c5]">
                      {item.title}
                    </span>
                  )}
                </span>
                <span className="mt-5 flex items-center justify-between gap-3 px-1">
                  <span className="text-xl font-semibold tracking-tight">
                    {item.title}
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 shrink-0 text-[#2f7968] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
                <span className="mt-2 line-clamp-3 px-1 pb-1 text-sm leading-relaxed text-[#5b625f]">
                  {item.summary}
                </span>
              </Link>
            </li>
          ))}
        </CardRail>
      </div>
    </section>
  );
}
