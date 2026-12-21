import "server-only";
import { getRelatedProducts } from "@/lib/content/relationships";
import { getStorefrontProducts } from "./wordpress-products";
import type { PageSettings } from "./storefront-settings";

export async function explorerProducts(
  context: { space: string } | { sector: string },
  copy: PageSettings,
  positions: Record<string, [number, number]>,
) {
  const catalogue = await getStorefrontProducts();
  const defaults = getRelatedProducts(context)
    .slice(0, 6)
    .map((product) => product.slug);
  const selected = copy.products?.filter(
    (slug) =>
      (positions[slug] || copy.markers?.[slug]) &&
      catalogue.some((item) => item.slug === slug),
  );
  return [...new Set(selected?.length ? selected : defaults)]
    .slice(0, 6)
    .flatMap((slug) => catalogue.filter((item) => item.slug === slug));
}
