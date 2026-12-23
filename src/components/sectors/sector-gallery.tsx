import type { ProductFamily, Space } from "@/types/content";
import { productConceptMediaBySlug } from "@/content/media";
import { getLeadRender } from "@/lib/products/renders";
import { routes } from "@/lib/routes";
import type { Route } from "next";
import { RelatedCarousel } from "@/components/products/single/related-carousel";

type Entry = {
  name: string;
  href: `/spaces/${string}` | `/products/${string}`;
  image?: string;
  caption: string;
  description?: string;
};

/** Browse rail for spaces or product families, using the shared carousel. */
export function SectorGallery({
  id,
  eyebrow,
  title,
  action,
  entries,
  variant,
}: {
  id: string;
  eyebrow: string;
  title: string;
  action?: { href: Route; label: string };
  entries: Entry[];
  variant: "spaces" | "families";
}) {
  const rooms = variant === "spaces";
  const items = entries.flatMap(
    ({ name, href, image, caption, description }) =>
      image
        ? [
            {
              slug: href,
              name,
              src: image,
              alt: name,
              use: rooms ? eyebrow : caption,
              detail: rooms ? caption : (description ?? ""),
              href,
            },
          ]
        : [],
  );
  if (!items.length) return null;
  return (
    <RelatedCarousel
      id={id}
      title={title}
      noun={rooms ? "space" : "family"}
      nounPlural={rooms ? "spaces" : "families"}
      items={items}
      allLink={action}
    />
  );
}

export function roomEntry(space: Space): Entry {
  return {
    name: space.name,
    href: routes.space(space.slug),
    image: `/media/spaces/generated/${space.slug}.png`,
    caption: space.summary,
  };
}
export function familyEntry(family: ProductFamily): Entry {
  const image =
    family.thumbnailMedia?.image?.src ??
    productConceptMediaBySlug[family.series[0]?.slug]?.src;
  // Swap concept art for a real render where the family has one.
  const render = image?.startsWith("/media/products/")
    ? getLeadRender(family.series.map((series) => series.slug))
    : undefined;
  return {
    name: family.name,
    href: routes.productFamily(family.slug),
    image: render?.src ?? image,
    caption: `${family.series.length} series`,
    description: family.shortDescription,
  };
}
