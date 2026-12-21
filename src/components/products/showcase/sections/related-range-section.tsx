import { RelatedCarousel } from "@/components/products/single/related-carousel";
import { routes } from "@/lib/routes";

export type RelatedItem = {
  family?: string;
  slug: string;
  title: string;
  summary: string;
  image: { src: string; alt: string } | null;
  href?: string;
};

/**
 * Related products or product families, using the shared carousel.
 */
export function RelatedRange({
  familyName,
  items,
  title = "Explore the range.",
}: {
  description?: string;
  familyName: string;
  items: RelatedItem[];
  title?: string;
  railLabel?: string;
}) {
  const slides = items.flatMap((item) =>
    item.image
      ? [
          {
            slug: item.slug,
            name: item.title,
            src: item.image.src,
            alt: item.image.alt || item.title,
            use: item.family ?? familyName,
            detail: item.summary,
            href: item.href ?? routes.product(item.slug),
          },
        ]
      : [],
  );
  if (!slides.length) return null;
  return (
    <RelatedCarousel
      id="related"
      title={title}
      noun="product"
      nounPlural="products"
      items={slides}
    />
  );
}
