import { SecondaryButton } from "@/components/ui/button";
import Image from "next/image";
import Link from "@/components/navigation/page-link";
import {
  ArrowUpRight,
  Users,
  Handshake,
  Lightbulb,
  BookOpen,
  Video,
  MessagesSquare,
  GraduationCap,
  Monitor,
} from "lucide-react";

import { routes } from "@/lib/routes";

import styles from "./space-gallery.module.css";

const icons: Record<string, typeof Users> = {
  "huddle-room": Users,
  "innovation-lab": Lightbulb,
  "collaboration-space": Handshake,
  library: BookOpen,
  "conference-room": Video,
  "seminar-room": MessagesSquare,
  "collaborative-learning-space": GraduationCap,
  "corporate-training-room": Monitor,
};
export function SpaceGallery({
  name,
  rooms,
}: {
  name: string;
  rooms: string[];
}) {
  const count = rooms.length >= 8 ? 4 : Math.min(2, rooms.length);
  const columns = Array.from({ length: count }, (_, i) =>
    rooms
      .filter((_, j) => j % count === i)
      .map((slug) => [slug, icons[slug] ?? Users] as const),
  );
  return (
    <section
      id="space-gallery"
      aria-labelledby="gallery-title"
      className="site-content text-brand-900 @container bg-white py-12 md:py-[5vw]"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-5 md:mb-10">
        <div>
          <p className="type-eyebrow text-accent">Space inspiration</p>
          <h2
            id="gallery-title"
            className="mt-3 text-[clamp(2.5rem,5vw,6rem)] leading-none font-semibold tracking-[-0.055em]"
          >
            Where <em className="text-accent">{name} fits</em>
          </h2>
          <p className="text-brand-800 mt-4 max-w-[58ch] leading-relaxed lg:text-lg">
            Explore room layouts for {name} and see how the furniture fits
            around people and equipment.
          </p>
        </div>
        <SecondaryButton asChild>
          <Link href={routes.spaces}>
            Explore Spaces <ArrowUpRight size={18} aria-hidden />
          </Link>
        </SecondaryButton>
      </div>
      <div className={styles.gallery} data-columns={count}>
        {columns.map((rooms, column) => {
          // Fold the two right columns into the first two on small screens.
          const sequence =
            count === 4 && column < 2
              ? [...rooms, ...columns[column + 2]]
              : rooms;
          return (
            <div
              key={column}
              className={styles.track}
              style={
                { "--cycle": rooms.length * 9 + "s" } as React.CSSProperties
              }
            >
              {[...sequence, ...sequence].map(([slug, Icon], index) => (
                <div
                  key={index}
                  aria-hidden={index >= sequence.length}
                  className={`relative aspect-square overflow-hidden ${index % sequence.length >= rooms.length ? "sm:hidden" : ""}`}
                >
                  <Image
                    src={`/media/spaces/generated/${slug}.png`}
                    alt=""
                    fill
                    loading="lazy"
                    fetchPriority="low"
                    sizes={
                      count === 4 ? "(max-width:639px) 47vw, 24vw" : "47vw"
                    }
                    className="object-cover"
                  />
                  <div className={styles.caption}>
                    <Icon aria-hidden strokeWidth={1.8} className="shrink-0" />
                    <span>{slug.replaceAll("-", " ")}</span>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
