import { familyEntry, roomEntry } from "@/components/sectors/sector-gallery";
import { getPageSettings } from "@/lib/cms/page-settings";
import { Collection, CompanyStory } from "@/components/layout/collection";
import { ProjectCta } from "@/components/layout/project-cta";
import { Suspense } from "react";
import {
  BrandStrip,
  Industries,
  WhyOnespace,
  PlanningTools,
  LatestArticles,
  Partnership,
} from "@/components/home/home-sections";
import { productFamilies, spaces } from "@/content";
import { routes } from "@/lib/routes";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { HomeHero } from "@/components/motion/home-hero";

const familySlugs = [
  "presentation-stations",
  "display-stands",
  "mobile-av-carts",
  "technology-credenzas",
  "collaboration-tables",
  "interactive-kiosks",
];
const spaceSlugs = [
  "lecture-theatre",
  "classroom",
  "boardroom",
  "conference-room",
  "corporate-training-room",
  "control-room",
];
export function generateMetadata() {
  return createWordPressMetadata({ path: routes.home });
}

export default async function HomePage() {
  const copy = await getPageSettings("/");
  const featuredFamilies = (copy.families ?? familySlugs).flatMap((slug) =>
    productFamilies.filter((f) => f.slug === slug),
  );
  const featuredSpaces = (copy.spaces ?? spaceSlugs).flatMap((slug) =>
    spaces.filter((s) => s.slug === slug),
  );
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <HomeHero title={copy.title} description={copy.description} />
      <BrandStrip />
      <WhyOnespace />
      <Collection
        title="Explore our furniture"
        entries={featuredFamilies.map(familyEntry)}
      />
      <Collection
        rooms
        title="Explore by room"
        entries={featuredSpaces.map(roomEntry)}
      />
      <Industries />
      <CompanyStory />
      <PlanningTools />
      <Suspense
        fallback={
          <div
            className="min-h-72"
            role="status"
            aria-label="Loading latest articles"
          />
        }
      >
        <LatestArticles />
      </Suspense>
      <Partnership />
      <WordPressPageContent path={routes.home} />
      <ProjectCta
        title="Let's plan your space."
        description="Share your room dimensions, equipment list and project timeline for a furniture recommendation and quote."
        primaryAction={{ href: routes.contact, label: "Discuss your project" }}
      />
    </main>
  );
}
