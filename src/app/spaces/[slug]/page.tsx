import { explorerProducts } from "@/lib/cms/explorer-products";
import { ProjectLinks } from "@/components/projects/project-links";
import { getPageSettings } from "@/lib/cms/page-settings";
import { AccessoryRail } from "@/components/products/showcase/sections/accessories-section";
import {
  SectorGallery,
  familyEntry,
} from "@/components/sectors/sector-gallery";
import { ProductExplorer } from "@/components/products/product-explorer";
import { spaceProductMarkers } from "@/content/space-product-markers";
import { RelatedCarousel } from "@/components/products/single/related-carousel";
import { OverviewSection } from "@/components/products/showcase/sections/overview-section";
import { SpaceSectorHero } from "@/components/layout/space-sector-hero";
import { ProjectCta } from "@/components/layout/project-cta";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { accessories, productFamilies, sectors, spaces } from "@/content";
import {
  productToAccessories,
  projectRelationships,
  sectorToSpaces,
  spaceToProductFamilies,
} from "@/content/relationships";
import { getStorefrontProjects } from "@/lib/cms/wordpress-projects";

import { getContentBreadcrumbs } from "@/lib/navigation/content-navigation";
import { routes } from "@/lib/routes";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { mediaAssets, sectorHeroMediaBySlug } from "@/content/media";

export function generateStaticParams() {
  return spaces.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const space = spaces.find((item) => item.slug === slug);
  return space
    ? createWordPressMetadata({
        title:
          space.slug === "education-training-room"
            ? "Education Training Room"
            : space.slug === "corporate-training-room"
              ? "Corporate Training Room"
              : space.name,
        image: { url: getSpaceEnvironmentMedia(space).src, alt: space.name },
        description: space.seo.description,
        path: routes.space(space.slug),
        noIndex: space.dataStatus !== "verified" || space.seo.noIndex,
      })
    : {};
}
export default async function SpacePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const space = spaces.find((item) => item.slug === slug);
  if (!space) notFound();
  const copy = await getPageSettings(routes.space(slug));
  const relatedProducts = await explorerProducts(
    { space: slug },
    copy,
    spaceProductMarkers[slug] ?? {},
  );
  const spaceEnvironmentMedia = getSpaceEnvironmentMedia(space);
  const relatedSectors = sectors.filter((sector) =>
    sectorToSpaces[sector.slug]?.includes(slug),
  );
  const recommendedFamilies = (
    copy.families ??
    spaceToProductFamilies[slug] ??
    []
  )
    .map((familySlug) =>
      productFamilies.find((family) => family.slug === familySlug),
    )
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const accessorySlugs = [
    ...new Set(
      relatedProducts.flatMap(
        (product) => productToAccessories[product.slug] ?? [],
      ),
    ),
  ];
  const recommendedAccessories = accessorySlugs
    .map((accessorySlug) =>
      accessories.find((accessory) => accessory.slug === accessorySlug),
    )
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 8);
  const relatedProjects = (await getStorefrontProjects()).filter((project) =>
    project.wordpress
      ? project.spaces.includes(space.id)
      : projectRelationships[project.slug]?.spaces.includes(slug),
  );
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <SpaceSectorHero
        image={spaceEnvironmentMedia}
        breadcrumbs={getContentBreadcrumbs("space", slug)}
        eyebrow={copy.eyebrow ?? space.group}
        title={copy.title ?? space.name}
        summary={copy.description ?? space.summary}
      />

      <SectorGallery
        id="families"
        title="Furniture for this space"
        eyebrow="Recommended product families"
        variant="families"
        entries={recommendedFamilies.map(familyEntry)}
        action={{ href: routes.products, label: "All products" }}
      />
      <ProductExplorer
        key={slug}
        title={space.name}
        products={relatedProducts}
        image={spaceEnvironmentMedia}
        markers={{ ...spaceProductMarkers[slug], ...copy.markers }}
      />

      <OverviewSection
        id="planning"
        eyebrow="Room planning"
        title={`${space.name} requirements`}
        columns={["Area", "Details"]}
        statement={`${space.name} requirements: confirm the activities, people, technology and priorities before choosing furniture.`}
        aside={{
          title: "Before ordering",
          copy: "Ask ONESPACE to confirm the fit with your room, furniture and equipment.",
        }}
        pillars={[
          { label: "Activities", copy: space.activities.join("; ") },
          {
            label: "People using the room",
            copy: space.primaryUsers.join("; "),
          },
          {
            label: "Technology",
            copy: space.technologyRequirements.join("; "),
          },
          {
            label: "Design priorities",
            copy: space.designPriorities.join("; "),
          },
        ]}
        links={[]}
      />
      <AccessoryRail
        accessories={recommendedAccessories}
        paired={new Set(accessorySlugs)}
        preserveOrder
        eyebrow="Recommended accessories"
        title="Mounting, power and connectivity"
        description="Choose accessories for the equipment and cable routes in your room."
      />
      {relatedSectors.length > 0 && (
        <RelatedCarousel
          id="related-sectors"
          title="Where this space is commonly used"
          noun="sector"
          nounPlural="sectors"
          allLink={{ href: routes.sectors, label: "All sectors" }}
          items={relatedSectors.map((sector) => ({
            slug: sector.slug,
            name: sector.name,
            src:
              sectorHeroMediaBySlug[sector.slug]?.src ??
              mediaAssets.sectorsMainHero.src,
            alt: sector.name,
            use: "Related sector",
            detail: sector.summary,
            href: routes.sector(sector.slug),
          }))}
        />
      )}

      <ProjectLinks projects={relatedProjects} />
      <ProjectCta
        title="Have a room layout in mind?"
        description="Share your plans and equipment list with our design team."
      />
      <WordPressPageContent path={routes.space(slug)} />
    </main>
  );
}

function getSpaceEnvironmentMedia(space: (typeof spaces)[number]) {
  return {
    src: `/media/spaces/generated/${space.slug}.png`,
    alt: `${space.name} environment with recommended ONESPACE technology furniture products integrated into the room`,
  };
}
