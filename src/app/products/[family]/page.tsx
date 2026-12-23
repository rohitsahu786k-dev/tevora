import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductFamilyCollectionPage } from "@/components/product-families/product-family-collection-page";
import { accessories, productFamilies, spaces } from "@/content";
import renderGallery from "@/content/product-render-gallery.json";
import { productToAccessories, productToSpaces } from "@/content/relationships";
import { getStorefrontProducts } from "@/lib/cms/wordpress-products";
import { getWordPressCollectionConfig } from "@/lib/cms/wordpress-collections";
import { getFamilyFilterDefinitions } from "@/lib/products/filtering";
import { getProductImage, getProductStudioImage } from "@/lib/products/media";
import { routes } from "@/lib/routes";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";

export const dynamicParams = false;

// Heroes show a real product render; concept art is only the fallback.
function getFamilyHeroImage(slugs: string[]) {
  const render = slugs
    .map(
      (slug) =>
        renderGallery[
          (slug === "huddle-table"
            ? "huddle"
            : slug) as keyof typeof renderGallery
        ]?.[0],
    )
    .find(Boolean);
  if (!render) return slugs.map(getProductStudioImage).find(Boolean);
  // The same content-hashed files are bundled in public/onespace-renders.
  return {
    src: `/onespace-renders/${render.src.split("/").pop()}`,
    alt: render.alt,
  };
}

export function generateStaticParams() {
  return productFamilies.map(({ slug }) => ({ family: slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ family: string }>;
}): Promise<Metadata> {
  const { family: slug } = await params;
  const family = productFamilies.find((item) => item.slug === slug);
  const shot =
    family && getFamilyHeroImage(family.series.map((series) => series.slug));
  return family
    ? createWordPressMetadata({
        title: family.seo.title,
        image: shot ? { url: shot.src, alt: shot.alt } : undefined,
        description: family.seo.description,
        path: routes.productFamily(family.slug),
        noIndex: family.dataStatus !== "verified" || family.seo.noIndex,
      })
    : {};
}

export default async function ProductFamilyPage({
  params,
}: {
  params: Promise<{ family: string }>;
}) {
  const { family: slug } = await params;
  const family = productFamilies.find((item) => item.slug === slug);
  if (!family) notFound();

  const [products, config] = await Promise.all([
    getStorefrontProducts(),
    getWordPressCollectionConfig(family.slug),
  ]);
  const familyProducts = products.filter(
    (product) => product.family === family.slug,
  );
  const heroImage = getFamilyHeroImage([
    ...familyProducts.map((product) => product.slug),
    ...family.series.map((series) => series.slug),
  ]);

  const spaceSlugs = [
    ...new Set(
      familyProducts.flatMap((product) =>
        product.supportedSpaces.length
          ? product.supportedSpaces
          : (productToSpaces[product.slug] ?? []),
      ),
    ),
  ];
  const supportedSpaces = spaceSlugs
    .map((spaceSlug) => spaces.find((space) => space.slug === spaceSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 8);

  const accessorySlugs = [
    ...new Set(
      familyProducts.flatMap((product) => [
        ...product.compatibleAccessories,
        ...(productToAccessories[product.slug] ?? []),
      ]),
    ),
  ];
  const compatibleAccessories = (
    config?.accessories.slugs.length ? config.accessories.slugs : accessorySlugs
  )
    .map((accessorySlug) =>
      accessories.find((accessory) => accessory.slug === accessorySlug),
    )
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const relatedItems = (
    config?.related.familySlugs.length
      ? config.related.familySlugs.flatMap((slug) =>
          productFamilies.filter((item) => item.slug === slug),
        )
      : productFamilies
  )
    .filter((relatedFamily) => relatedFamily.slug !== family.slug)
    .slice(0, config?.related.limit ?? 20)
    .map((relatedFamily) => {
      const media = products
        .filter((product) => product.family === relatedFamily.slug)
        .map(getProductImage)
        .find((image) => image?.kind === "image");
      return {
        slug: relatedFamily.slug,
        title: relatedFamily.name,
        summary: relatedFamily.shortDescription,
        image:
          media?.kind === "image" ? { src: media.src, alt: media.alt } : null,
        href: routes.productFamily(relatedFamily.slug),
      };
    });

  const order = config?.product.slugs ?? [];
  const displayedProducts = [
    ...order.flatMap((slug) =>
      familyProducts.filter((product) => product.slug === slug),
    ),
    ...familyProducts.filter((product) => !order.includes(product.slug)),
  ];
  const defaultFilters = getFamilyFilterDefinitions(
    family.slug,
    displayedProducts,
  );
  const filterDefinitions =
    config?.filters.enabled === false
      ? []
      : config?.filters.fields.length
        ? config.filters.fields.flatMap(({ field, label }) =>
            defaultFilters
              .filter((definition) => definition.field === field)
              .map((definition) => ({
                ...definition,
                label: label || definition.label,
              })),
          )
        : defaultFilters;
  const spaceNames = Object.fromEntries(
    spaces.map((space) => [space.slug, space.name]),
  );

  return (
    <ProductFamilyCollectionPage
      family={family}
      products={displayedProducts}
      config={config}
      definitions={filterDefinitions}
      spaceNames={spaceNames}
      heroImage={heroImage}
      accessories={compatibleAccessories}
      pairedAccessories={accessorySlugs}
      supportedSpaces={supportedSpaces}
      relatedItems={relatedItems}
    />
  );
}
