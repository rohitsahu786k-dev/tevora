import { ManagedHero } from "@/components/cms/managed-hero";
import { Suspense } from "react";
import { ConfigureExperience } from "@/components/configuration/configure-experience";
import { ProductBrowserSkeleton } from "@/components/products/product-browser-skeleton";

import { PrimaryButton } from "@/components/ui/button";
import { Container, Section } from "@/components/ui/system";
import Link from "@/components/navigation/page-link";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { routes } from "@/lib/routes";
import { getStorefrontProducts } from "@/lib/cms/wordpress-products";
export function generateMetadata() {
  return createWordPressMetadata({
    title: "Configure",
    description:
      "Configure ONESPACE technology furniture, add products to a basket and prepare an order request for project review.",
    path: routes.configure,
    noIndex: true,
  });
}
export default async function ConfigurePage() {
  const products = await getStorefrontProducts();
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <ManagedHero
        path="/configure"
        eyebrow="Configure"
        title={
          <>
            Configure products.
            <br />
            <span className="text-ink-muted">Build your basket.</span>
          </>
        }
        description="Select products, review published prices, add items to your basket and send an order request to ONESPACE for review."
        actions={
          <PrimaryButton asChild arrow>
            <Link href="#configure-products">Start configuring</Link>
          </PrimaryButton>
        }
      />
      <Section id="configure-products" className="py-8 md:py-10 lg:py-12">
        <Container>
          <Suspense fallback={<ProductBrowserSkeleton />}>
            <ConfigureExperience products={products} />
          </Suspense>
        </Container>
      </Section>
      <WordPressPageContent path={routes.configure} />
    </main>
  );
}
