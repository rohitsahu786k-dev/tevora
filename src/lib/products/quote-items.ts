import "server-only";
import { accessoryGuides, accessoryKey } from "@/content/accessory-guides";
export type QuoteItem = {
  price?: import("./pricing").ProductPrice | null;
  title: string;
  src?: string;
  style?: string;
  crop?: [number, number, number, number, string?];
};
import { products, accessories } from "@/content";
import { getCatalogue } from "@/lib/cms/wordpress-catalogue";
import {
  productConceptMediaBySlug,
  accessoryConceptMediaBySlug,
} from "@/content/media";

export async function quoteItems() {
  const catalogue = await getCatalogue().catch(() => []);
  const entries = new Map<string, QuoteItem>();
  for (const p of products)
    entries.set(p.slug, {
      title: p.name,
      src: productConceptMediaBySlug[p.slug]?.src,
    });
  for (const p of catalogue)
    entries.set(p.slug, {
      title: p.title,
      price: p.price,
      src: p.image?.src ?? entries.get(p.slug)?.src,
    });
  for (const a of accessories) {
    const src = accessoryConceptMediaBySlug[a.slug]?.src;
    entries.set(accessoryKey(a.slug), { title: a.name, src });
    for (const [style, ...crop] of accessoryGuides[a.slug]?.concepts ?? []) {
      entries.set(accessoryKey(a.slug, style), {
        title: a.name + " - " + style,
        src,
        style,
        crop,
      });
    }
  }
  return entries;
}
