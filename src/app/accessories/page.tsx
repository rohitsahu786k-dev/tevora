import { ManagedHero } from "@/components/cms/managed-hero";
import { guideGrid } from "@/components/ui/guide-card";
import Link from "@/components/navigation/page-link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { HeroStudioImage } from "@/components/layout/inner-page-hero";
import { ProjectCta } from "@/components/layout/project-cta";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { ProductCard } from "@/components/products/product-card";
import { PrimaryButton } from "@/components/ui/button";
import { Container } from "@/components/ui/system";
import { accessories } from "@/content";
import { mediaAssets } from "@/content/media";
import { routes } from "@/lib/routes";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";

export function generateMetadata() {
  return createWordPressMetadata({
    title: "Accessories",
    description:
      "Explore ONESPACE display mounts, equipment shelves, power modules, cable management and other accessories for technology furniture.",
    path: routes.accessories,
  });
}

export default function AccessoriesPage() {
  const hero = mediaAssets.cableManagementAccessoryConcept;
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <ManagedHero
        path="/accessories"
        layout="studio"
        headingId="accessories-title"
        eyebrow="Accessories"
        breadcrumbs={
          <Breadcrumbs
            items={[
              { label: "Home", href: routes.home },
              { label: "Accessories" },
            ]}
          />
        }
        title={
          <>
            From screen mounts
            <br />
            <span className="text-ink-muted">to cable trays.</span>
          </>
        }
        description="Choose how to mount your equipment, connect devices and keep cables organised. Save accessories alongside your furniture to request one project quote."
        media={<HeroStudioImage src={hero.src} alt={hero.alt} />}
        actions={
          <PrimaryButton asChild>
            <a href="#accessory-groups">
              Browse accessories <ArrowDown className="size-4" aria-hidden />
            </a>
          </PrimaryButton>
        }
      />
      <section
        id="accessory-groups"
        aria-labelledby="accessory-groups-title"
        className="scroll-mt-20 py-12 md:py-20"
      >
        <Container>
          <div className="border-line mb-8 flex flex-wrap items-baseline justify-between gap-4 border-b pb-5">
            <h2 id="accessory-groups-title" className="type-h3">
              Accessory groups
            </h2>
            <Link
              href="/saved"
              className="text-accent inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline"
            >
              View saved items <ArrowUpRight aria-hidden className="size-4" />
            </Link>
          </div>
          <ul className={guideGrid}>
            {accessories.map((accessory) => (
              <li key={accessory.slug} className="min-w-0">
                <ProductCard
                  accessory
                  entry={accessory}
                  href={routes.accessory(accessory.slug)}
                />
              </li>
            ))}
          </ul>
        </Container>
      </section>
      <ProjectCta
        title="Will it fit"
        accent="your furniture?"
        description="Share your furniture model, equipment list and room layout. Our team can help you check mounting points, cable routes and clearance before you order."
        primaryAction={{
          href: routes.designSupport,
          label: "Get design support",
        }}
      />
      <WordPressPageContent path={routes.accessories} />
    </main>
  );
}
