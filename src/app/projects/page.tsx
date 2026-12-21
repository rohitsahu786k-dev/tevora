import { SectorGallery, roomEntry } from "@/components/sectors/sector-gallery";
import { ProjectCta } from "@/components/layout/project-cta";
import { spaces } from "@/content";
import { ManagedHero } from "@/components/cms/managed-hero";
import { Suspense } from "react";
import { ProjectBrowser } from "@/components/projects/project-browser";
import { ProductBrowserSkeleton } from "@/components/products/product-browser-skeleton";
import { Container, Section } from "@/components/ui/system";

import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { routes } from "@/lib/routes";
import { getStorefrontProjects } from "@/lib/cms/wordpress-projects";
import { getStorefrontProducts } from "@/lib/cms/wordpress-products";
export function generateMetadata() {
  return createWordPressMetadata({
    title: "Projects",
    description:
      "Explore technology furniture layouts and project ideas for teaching, collaboration and control rooms.",
    path: routes.projects,
  });
}

export default async function ProjectsPage() {
  const [projects, products] = await Promise.all([
    getStorefrontProjects(),
    getStorefrontProducts(),
  ]);
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <ManagedHero
        path="/projects"
        eyebrow="Projects"
        title={
          <>
            Technology, put
            <br />
            <span className="text-ink-muted">into practice.</span>
          </>
        }
        description="Explore how furniture, screens and equipment can work together in teaching, meeting and control rooms."
      />
      {projects.length ? (
        <Section>
          <Container>
            <Suspense fallback={<ProductBrowserSkeleton />}>
              <ProjectBrowser
                projects={projects}
                products={products.map(({ id, name, productFamily }) => ({
                  id,
                  name,
                  productFamily,
                }))}
              />
            </Suspense>
          </Container>
        </Section>
      ) : (
        <>
          <SectorGallery
            id="examples"
            eyebrow="Planning examples"
            title="Explore room layouts"
            variant="spaces"
            entries={[
              "lecture-theatre",
              "conference-room",
              "control-room",
            ].flatMap((slug) =>
              spaces.filter((room) => room.slug === slug).map(roomEntry),
            )}
            action={{ href: routes.spaces, label: "All spaces" }}
          />
          <ProjectCta
            title="Working on a similar project?"
            description="Send your room plan and equipment list for a project-specific recommendation."
          />
        </>
      )}
      <WordPressPageContent path={routes.projects} />
    </main>
  );
}
