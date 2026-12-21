import { explorerProducts } from "@/lib/cms/explorer-products";
import { ProjectLinks } from "@/components/projects/project-links";
import { getPageSettings } from "@/lib/cms/page-settings";
import { SectorNavigation } from "@/components/sectors/sector-navigation";
import {
  SectorGallery,
  roomEntry,
  familyEntry,
} from "@/components/sectors/sector-gallery";
import { SectorPlanning } from "@/components/sectors/sector-planning";
import { ProductExplorer } from "@/components/products/product-explorer";
import type { Metadata } from "next";
import { ProjectCta } from "@/components/layout/project-cta";
import { SpaceSectorHero } from "@/components/layout/space-sector-hero";

import { notFound } from "next/navigation";

import { productFamilies, sectors, spaces } from "@/content";
import { getStorefrontProjects } from "@/lib/cms/wordpress-projects";
import {
  projectRelationships,
  spaceToProductFamilies,
} from "@/content/relationships";
import { getRelatedSpaces } from "@/lib/content/relationships";
import { getContentBreadcrumbs } from "@/lib/navigation/content-navigation";
import { routes } from "@/lib/routes";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { sectorProductMarkers } from "@/content/sector-product-markers";
import { sectorHeroMediaBySlug } from "@/content/media";

export function generateStaticParams() {
  return sectors.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sector = sectors.find((item) => item.slug === slug);
  return sector
    ? createWordPressMetadata({
        title: sector.seo.title,
        image: sectorHeroMediaBySlug[slug]
          ? { url: sectorHeroMediaBySlug[slug].src, alt: sector.name }
          : undefined,
        description: sector.seo.description,
        path: routes.sector(sector.slug),
        noIndex: sector.dataStatus !== "verified" || sector.seo.noIndex,
      })
    : {};
}

export default async function SectorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sector = sectors.find((item) => item.slug === slug);
  if (!sector) notFound();
  const copy = await getPageSettings(routes.sector(slug));

  const typicalSpaces =
    copy.spaces?.flatMap((id) => spaces.filter((space) => space.slug === id)) ??
    getRelatedSpaces({ sector: slug });
  const familySlugs = [
    ...new Set(
      typicalSpaces.flatMap(
        (space) => spaceToProductFamilies[space.slug] ?? [],
      ),
    ),
  ];
  const recommendedFamilies = (copy.families ?? familySlugs)
    .map((familySlug) =>
      productFamilies.find((family) => family.slug === familySlug),
    )
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const recommendedProducts = await explorerProducts(
    { sector: slug },
    copy,
    sectorProductMarkers[slug] ?? {},
  );
  const media = sectorHeroMediaBySlug[slug];
  const heroMedia =
    media?.kind === "image"
      ? media
      : {
          src: "/media/home/technology-learning-hero.png",
          alt: `Technology-enabled environment for ${sector.name}`,
        };
  const relatedProjects = (await getStorefrontProjects()).filter((project) =>
    project.wordpress
      ? project.sector === sector.id
      : projectRelationships[project.slug]?.sector === slug,
  );

  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <SpaceSectorHero
        image={heroMedia}
        breadcrumbs={getContentBreadcrumbs("sector", slug)}
        eyebrow={copy.eyebrow ?? "Sector"}
        title={copy.title ?? sector.name}
        summary={copy.description ?? sector.summary}
      />

      <SectorNavigation />

      <SectorGallery
        id="spaces"
        variant="spaces"
        eyebrow={sector.name}
        title={
          slug === "higher-education"
            ? "Explore campus spaces"
            : "Explore spaces"
        }
        action={{ href: routes.spaces, label: "All spaces" }}
        entries={typicalSpaces.map(roomEntry)}
      />

      <ProductExplorer
        key={slug}
        id="products"
        heading="Products in context"
        title={sector.name}
        products={recommendedProducts}
        markers={{ ...sectorProductMarkers[slug], ...copy.markers }}
        image={heroMedia}
      />

      <SectorGallery
        id="families"
        variant="families"
        eyebrow="Product families"
        title="Browse by furniture type"
        action={{ href: routes.products, label: "All products" }}
        entries={recommendedFamilies.map(familyEntry)}
      />

      <SectorPlanning notesOverride={copy.planning} sector={sector} />

      <ProjectLinks projects={relatedProjects} />
      <ProjectCta
        title={
          slug === "higher-education"
            ? "Planning a campus project?"
            : "Planning a new space?"
        }
        description="Share your floor plan, equipment list or early ideas with our design team."
      />
      <WordPressPageContent path={routes.sector(slug)} />
    </main>
  );
}
