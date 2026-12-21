"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useSelectedModel } from "./variant-store";

export type ModelImageMap = Record<string, { src: string; alt: string }>;

/**
 * Renders a product image that automatically updates when the user switches
 * representative 3D models anywhere on the page.
 */
export function SelectedModelPreview({
  productSlug,
  defaultModelId,
  imagesByModel,
  fallback,
  mode,
  sizes,
  className,
}: {
  productSlug: string;
  defaultModelId: string | null;
  imagesByModel?: ModelImageMap;
  fallback: { src: string; alt: string };
  mode: "cutout" | "studio" | "photo";
  sizes: string;
  className?: string;
}) {
  const [selectedId] = useSelectedModel(productSlug, defaultModelId ?? "");
  const active =
    (imagesByModel && selectedId ? imagesByModel[selectedId] : null) ??
    fallback;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={active.src}
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.985 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0"
      >
        <Image
          src={active.src}
          alt={active.alt}
          fill
          sizes={sizes}
          className={cn(
            mode === "photo" ? "object-cover" : "object-contain",
            mode === "cutout" &&
              "p-2 drop-shadow-[0_32px_48px_rgb(0_0_0/0.55)]",
            mode === "studio" && "p-6 mix-blend-multiply",
            className,
          )}
        />
      </motion.div>
    </AnimatePresence>
  );
}
