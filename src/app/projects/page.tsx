import { Suspense } from "react";
import { ProjectBrowser } from "@/components/projects/project-browser";
import { ProductBrowserSkeleton } from "@/components/products/product-browser-skeleton";
import { Container, Section, SectionHeader } from "@/components/ui/system";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { routes } from "@/lib/routes";
import { getStorefrontProjects } from "@/lib/cms/wordpress-projects";
import { getStorefrontProducts } from "@/lib/cms/wordpress-products";
export function generateMetadata() {
  return createWordPressMetadata({
    title: "Projects",
    description:
      "Explore published ONESPACE technology-furniture applications across professional spaces.",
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
      <Section>
        <Container>
          <SectionHeader
            eyebrow="Projects"
            title="Technology, put into practice."
            description="Explore approved technology-furniture applications across education, corporate and specialist spaces."
          />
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
      <WordPressPageContent path={routes.projects} />
    </main>
  );
}
