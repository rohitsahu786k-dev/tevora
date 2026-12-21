import { ManagedHero } from "@/components/cms/managed-hero";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { HeroStudioImage } from "@/components/layout/inner-page-hero";
import { SectorGallery, roomEntry } from "@/components/sectors/sector-gallery";

import { spaces } from "@/content";
import { mediaAssets } from "@/content/media";
import { routes } from "@/lib/routes";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";

export function generateMetadata() {
  return createWordPressMetadata({
    title: "Spaces",
    description:
      "Explore ONESPACE product recommendations by room type, from learning spaces and meeting rooms to specialist and public environments.",
    path: routes.spaces,
  });
}

const groups = [
  "Education Spaces",
  "Corporate Spaces",
  "Specialist Spaces",
  "Public and Self-Service Spaces",
] as const;

export default function SpacesPage() {
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <ManagedHero
        path="/spaces"
        layout="studio"
        eyebrow="Spaces"
        title="Spaces shaped by technology."
        description="Choose the room type and see which ONESPACE product families help support presentation, collaboration, control, display and equipment integration."
        breadcrumbs={
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Spaces" }]}
          />
        }
        media={
          <HeroStudioImage
            src={mediaAssets.spacesMainHero.src}
            alt={mediaAssets.spacesMainHero.alt}
          />
        }
      />

      {groups.map((group, groupIndex) => {
        const groupSpaces = spaces.filter((space) => space.group === group);
        if (!groupSpaces.length) return null;

        return (
          <SectorGallery
            key={group}
            variant="spaces"
            id={group.toLowerCase().replaceAll(" ", "-")}
            eyebrow={`0${groupIndex + 1} / Room guide`}
            title={group}
            entries={groupSpaces.map(roomEntry)}
          />
        );
      })}
      <WordPressPageContent path={routes.spaces} />
    </main>
  );
}
