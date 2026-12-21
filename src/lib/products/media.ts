import { productConceptMediaBySlug } from "@/content/media";
import type { Product } from "@/types/content";

export function getProductStudioImage(slug: string) {
  const image = productConceptMediaBySlug[slug];
  return image?.kind === "image"
    ? { src: image.src, alt: image.alt }
    : undefined;
}

export function getProductImage(product: Product) {
  const image = product.heroMedia?.image;
  return image
    ? { kind: "image" as const, ...image, blurDataURL: undefined }
    : productConceptMediaBySlug[product.slug];
}
