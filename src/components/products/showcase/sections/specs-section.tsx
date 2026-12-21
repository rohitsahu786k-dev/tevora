import type { ProductDocument } from "@/lib/products/experience";
import { ProductSpecs } from "@/components/products/single/product-sections";
import type { ModelImageMap } from "../selected-model-preview";
import type { ShowcaseImage, SpecGroup } from "./types";

/**
 * Specifications section for showcase pages. Renders the shared
 * "at a glance" table (Part / Details / Confirm before ordering) so every
 * product and accessory page uses the same layout.
 */
export function SpecsSection({
  productName,
  groups,
  options,
}: {
  productName: string;
  groups: SpecGroup[];
  options: { title: string; items: { name: string; note?: string }[] }[];
  /** Accepted for caller compatibility; the shared table has no media slot. */
  productSlug?: string;
  image?: ShowcaseImage | null;
  imagesByModel?: ModelImageMap;
  defaultModelId?: string | null;
  datasheet?: ProductDocument;
  contactHref?: string;
}) {
  const rows: string[][] = [
    ...groups.flatMap((group) =>
      group.items.map((item) => [
        item.label,
        [item.value, item.unit].filter(Boolean).join(" ") ||
          "Confirmed during project review",
        item.note ?? group.name,
      ]),
    ),
    ...options.map((group) => [
      group.title,
      group.items.map((item) => item.name).join(", "),
      group.items
        .map((item) => item.note)
        .filter(Boolean)
        .join(" ") || "Options",
    ]),
  ];
  if (!rows.length) return null;
  return <ProductSpecs name={productName} specifications={rows} />;
}
