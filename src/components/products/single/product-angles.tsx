"use client";

import { ButtonControl } from "@/components/ui/button";
import Image from "next/image";
import Link from "@/components/navigation/page-link";
import { useState } from "react";
import styles from "@/components/motion/showroom.module.css";

export function ProductAngles({
  name,
  views,
  cutout,
  image,
  alt,
}: {
  name: string;
  views: Record<string, string>;
  cutout?: string;
  image: string;
  alt: string;
}) {
  const [angle, setAngle] = useState(
    cutout?.includes("/onespace-huddle-render-") && views.front
      ? "front"
      : "hero",
  );
  const source = angle === "hero" ? cutout || image : views[angle];
  const studio = source.includes("/onespace-renders/");
  const options = Object.keys(views).filter((key) => key !== "hero");
  return (
    <div>
      <Link
        href="#gallery"
        aria-label={`Open ${name} gallery`}
        className={
          cutout
            ? styles.model + (studio ? " " + styles.render : "")
            : "relative block h-[clamp(15rem,33vw,38rem)] overflow-hidden rounded-2xl bg-white"
        }
      >
        <Image
          src={source}
          alt={cutout ? name + " " + angle + " view" : alt}
          fill
          loading="eager"
          fetchPriority="high"
          unoptimized={Boolean(cutout)}
          sizes="(min-width:768px) 50vw,90vw"
          className="object-contain"
        />
      </Link>
      {cutout && options.length > 0 && (
        <div className={styles.angles} role="group" aria-label="Product angle">
          {["hero", ...options].map((key) => (
            <ButtonControl
              key={key}
              aria-pressed={angle === key}
              onClick={() => setAngle(key)}
            >
              {key === "hero"
                ? "Perspective"
                : key === "left"
                  ? "Elevated"
                  : key}
            </ButtonControl>
          ))}
        </div>
      )}
    </div>
  );
}
