import { RelatedCarousel } from "@/components/products/single/related-carousel";
import { accessoryConceptMediaBySlug } from "@/content/media";
import { routes } from "@/lib/routes";
import type { Accessory } from "@/types/content";

/**
 * Related / recommended accessories. Uses the same carousel as the
 * "Related products" section on the product page.
 */
export function AccessoryRail({
  accessories,
  paired,
  title = "Related accessories",
  preserveOrder = false,
}: {
  accessories: Accessory[];
  paired: ReadonlySet<string>;
  /** Accepted for caller compatibility; the carousel shows its own heading. */
  eyebrow?: string;
  title?: string;
  description?: string;
  preserveOrder?: boolean;
}) {
  const ordered = preserveOrder
    ? accessories
    : [...accessories].sort(
        (a, b) => Number(paired.has(b.slug)) - Number(paired.has(a.slug)),
      );
  const items = ordered.flatMap((accessory) => {
    const image =
      accessory.heroMedia?.image ?? accessoryConceptMediaBySlug[accessory.slug];
    if (!image) return [];
    return [
      {
        slug: accessory.slug,
        name: accessory.name,
        src: image.src,
        alt: image.alt || accessory.name,
        use: accessory.descriptor || accessory.name,
        detail: accessory.description,
        href: routes.accessory(accessory.slug),
      },
    ];
  });
  if (!items.length) return null;
  return (
    <RelatedCarousel
      id="accessories"
      title={title}
      noun="accessory"
      nounPlural="accessories"
      items={items}
      nameClassName="text-accent/50"
      allLink={{ href: routes.accessories, label: "All accessories" }}
    />
  );
}
