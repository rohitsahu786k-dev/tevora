import Image from "next/image";
import Link from "@/components/navigation/page-link";
import {
  Activity,
  Building2,
  CalendarDays,
  GraduationCap,
  Hotel,
  Landmark,
  Monitor,
  Presentation,
  Radio,
  Waypoints,
  type LucideIcon,
} from "lucide-react";
import { routes } from "@/lib/routes";

const sectorIcons: Record<string, LucideIcon> = {
  corporate: Building2,
  "higher-education": GraduationCap,
  government: Landmark,
  healthcare: Activity,
  hospitality: Hotel,
  "broadcast-media": Radio,
  "control-command": Waypoints,
  "training-centres": Presentation,
  "public-spaces": Monitor,
  "events-venues": CalendarDays,
};

export function SectorImageCard({
  title,
  slug,
  image,
  sizes,
}: {
  title: string;
  slug: string;
  image: string;
  sizes: string;
}) {
  const Icon = sectorIcons[slug] ?? Building2;

  return (
    <Link
      href={routes.sector(slug)}
      draggable={false}
      className="group relative isolate flex aspect-[3/2] min-h-44 items-end overflow-hidden rounded-xl bg-[#17231e] text-white ring-1 ring-white/15 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
    >
      <Image
        src={image}
        alt=""
        fill
        sizes={sizes}
        draggable={false}
        className="-z-20 object-cover object-center transition-transform duration-500 group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none"
      />
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(10,20,15,.94)_0%,rgba(10,20,15,.8)_20%,rgba(10,20,15,.28)_52%,transparent_78%)]"
      />
      <span className="flex items-center gap-3 px-4 pt-4 pb-3.5 sm:px-5">
        <Icon aria-hidden className="size-6 shrink-0" strokeWidth={1.6} />
        <span className="max-w-44 text-sm leading-tight font-semibold text-balance sm:text-base">
          {title}
        </span>
      </span>
    </Link>
  );
}
