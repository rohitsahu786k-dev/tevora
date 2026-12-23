"use client";

import Image from "next/image";
import Link from "@/components/navigation/page-link";
import { Bebas_Neue } from "next/font/google";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { routes } from "@/lib/routes";
import styles from "./accessories.module.css";

const display = Bebas_Neue({ subsets: ["latin"], weight: "400" });

// Frame one item from each 340-unit-wide product sheet (x, y, width, height).
const groups = [
  ["Power", "power", 118, 55, 54, 45],
  ["Connectivity", "connectivity", 1, 8, 106, 57],
  ["Cable Management", "cable-management", 184, 2, 84, 55],
  ["Device Shelves", "device-shelves", 4, 10, 107, 48],
  ["Accessibility", "accessibility", 264, 5, 71, 53],
  ["Camera Mounting", "camera-mounting", 16, 21, 82, 48],
  ["Soundbar Mounting", "soundbar-mounting", 6, 75, 100, 62],
  ["Rack Integration", "rack-integration", 4, 9, 104, 62],
  ["Mobility", "mobility", 10, 3, 49, 54],
  ["Security", "security", 4, 155, 184, 65],
  ["Equipment Cooling", "equipment-cooling", 8, 155, 132, 71],
  ["Display Mounting", "display-mounting", 0, 0, 340, 226],
] as const;

export function Accessories({
  name,
  slugs,
}: {
  name: string;
  slugs: string[];
}) {
  const categories = groups.filter(([, slug]) => slugs.includes(slug));
  const [active, setActive] = useState<string>(categories[0]?.[1] ?? "");
  if (!categories.length) return null;

  return (
    <section
      id="accessories"
      aria-labelledby="accessories-title"
      className={`${styles.section} ${display.className}`}
    >
      <div className="site-content">
        <h2 id="accessories-title">{name} accessories</h2>
        <ul className={styles.list}>
          {categories.map(([name, slug, x, y, width, height], index) => (
            <li key={slug}>
              <Link
                className={styles.row}
                href={routes.accessory(slug)}
                aria-label={`View ${name} accessories`}
                data-active={active === slug}
                onMouseEnter={() => setActive(slug)}
                onFocus={() => setActive(slug)}
                prefetch={false}
              >
                <span className={styles.preview}>
                  <span
                    className={styles.frame}
                    style={{
                      aspectRatio: String(width / height),
                      maxWidth: (width / height) * 76 + "vh",
                      clipPath:
                        slug === "connectivity"
                          ? "polygon(0 0,100% 0,100% 100%,60% 100%,0 77%)"
                          : undefined,
                    }}
                  >
                    <Image
                      src={`/media/accessories/${name}.png`}
                      alt=""
                      width={1536}
                      height={1024}
                      sizes="1536px"
                      style={{
                        width: (340 / width) * 100 + "%",
                        maxWidth: "none",
                        transform: `translate(${(-x / 340) * 100}%, ${(-y / ((340 * 2) / 3)) * 100}%)`,
                      }}
                    />
                  </span>
                </span>
                <span className={styles.title}>
                  <span className={styles.number}>0{index + 1}</span>
                  {name}
                </span>
                <span className={styles.action}>
                  <span>View {name} accessories</span>
                  <ArrowRight aria-hidden size={22} strokeWidth={1.2} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
