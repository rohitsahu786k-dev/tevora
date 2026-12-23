import { ManagedHero } from "@/components/cms/managed-hero";
import Link from "@/components/navigation/page-link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { Container, Section } from "@/components/ui/system";
import { sectors } from "@/content";
import { sectorToSpaces } from "@/content/relationships";
import { mediaAssets } from "@/content/media";
import { routes } from "@/lib/routes";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { StaggerContainer, StaggerItem } from "@/components/motion";
import { HeroStudioImage } from "@/components/layout/inner-page-hero";

export function generateMetadata() {
  return createWordPressMetadata({
    title: "Sectors",
    description:
      "Explore ONESPACE product guidance for education, workplace, government, healthcare, public and specialist technology spaces.",
    path: routes.sectors,
  });
}

export default function SectorsPage() {
  const sectorHeroImage = mediaAssets.sectorsMainHero;
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <ManagedHero
        path="/sectors"
        layout="studio"
        headingId="sectors-title"
        eyebrow="Sectors"
        title="Technology furniture across sectors."
        description="Choose your sector to explore room types, furniture and technology requirements for your project."
        breadcrumbs={
          <Breadcrumbs
            items={[{ label: "Home", href: routes.home }, { label: "Sectors" }]}
          />
        }
        media={
          <HeroStudioImage
            src={sectorHeroImage.src}
            alt={sectorHeroImage.alt}
          />
        }
      />
      <Section className="py-10 md:py-12">
        <Container>
          <StaggerContainer as="ol" className="border-line border-t">
            {sectors.map((sector, index) => (
              <StaggerItem key={sector.slug} className="border-line border-b">
                <Link
                  href={routes.sector(sector.slug)}
                  className="motion-card group hover:bg-accent-light grid min-h-28 gap-4 py-4 md:grid-cols-12 md:px-5"
                >
                  <span className="type-model text-ink-muted md:col-span-1">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="md:col-span-4">
                    <h2 className="type-h4">{sector.name}</h2>
                    <p className="type-series text-accent mt-2">
                      {sectorToSpaces[sector.slug]?.length ?? 0} RELEVANT SPACES
                    </p>
                  </div>
                  <p className="type-body-sm text-ink-muted line-clamp-2 max-w-xl md:col-span-5">
                    {sector.summary}
                  </p>
                  <ArrowRight
                    aria-hidden
                    className="motion-arrow size-5 md:col-span-2 md:justify-self-end"
                  />
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </Container>
      </Section>
      <WordPressPageContent path={routes.sectors} />
    </main>
  );
}
