import { productConceptMediaBySlug } from "@/content/media";
import type { Product } from "@/types/content";

export function getProductImage(product: Product) {
  const image = product.heroMedia?.image;
  return image
    ? { kind: "image" as const, ...image, blurDataURL: undefined }
    : productConceptMediaBySlug[product.slug];
}
