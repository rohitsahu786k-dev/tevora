import { getPageSettings } from "@/lib/cms/page-settings";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import Link from "@/components/navigation/page-link";
import { SecondaryButton, PrimaryButton } from "@/components/ui/button";
import { Suspense } from "react";

import { ProjectCta } from "@/components/layout/project-cta";
import { CatalogueBrowser } from "@/components/products/catalogue-browser";

import { ProductBrowserSkeleton } from "@/components/products/product-browser-skeleton";
import { Container, EmptyState } from "@/components/ui/system";
import { getCatalogue } from "@/lib/cms/wordpress-catalogue";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { getCanonicalUrl } from "@/lib/navigation/content-navigation";
import { routes } from "@/lib/routes";

type Search = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Search;
}) {
  const filtered = Object.keys(await searchParams).some(
    (key) =>
      key.startsWith("f.") || ["q", "sort", "min", "max", "page"].includes(key),
  );
  const meta = await createWordPressMetadata({
    title: "Products",
    description:
      "Explore ONESPACE technology-integrated furniture product families for presentation, display, collaboration and equipment integration.",
    path: routes.products,
  });
  return filtered
    ? {
        ...meta,
        alternates: {
          ...meta.alternates,
          canonical: getCanonicalUrl(routes.products),
        },
        robots: { index: false, follow: true },
      }
    : meta;
}

async function Catalogue() {
  const products = await getCatalogue().catch((error) => {
    console.error("Unable to load the WordPress product catalogue", error);
    return null;
  });
  if (!products?.length)
    return (
      <Container className="py-12">
        <EmptyState
          title={
            products
              ? "No products available"
              : "The catalogue is temporarily unavailable"
          }
          description={
            products
              ? "Check back for newly published products."
              : "Try loading the catalogue again, or contact us for help with your project."
          }
          action={
            products ? (
              <Link href={routes.contact} className="text-accent underline">
                Contact our team
              </Link>
            ) : (
              <form action={routes.products}>
                <SecondaryButton>Reload catalogue</SecondaryButton>
              </form>
            )
          }
        />
      </Container>
    );
  return <CatalogueBrowser products={products} />;
}

export default async function ProductsPage() {
  const copy = await getPageSettings(routes.products);
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <section
        className="text-brand-900 bg-[radial-gradient(ellipse_at_72%_28%,#fff,#e6efea_58%,#d6e5df)]"
        aria-labelledby="products-title"
      >
        <div className="mx-auto grid w-[90%] items-center gap-6 py-10 md:grid-cols-2 lg:py-14">
          <div>
            <p className="type-eyebrow text-accent">
              {copy.eyebrow ?? "Product catalogue"}
            </p>
            <h1
              id="products-title"
              className="my-4 max-w-[14ch] text-[clamp(2.6rem,5vw,6.5rem)] leading-[1.02] font-semibold tracking-[-.06em]"
            >
              {copy.title ?? "Technology furniture"}
            </h1>
            <p className="text-brand-800 max-w-md leading-relaxed">
              {copy.description ??
                "Compare lecterns, display stands, meeting tables and team desks. Choose a product to see its details and plan your installation."}
            </p>
            <PrimaryButton asChild className="mt-5">
              <Link href="#catalogue">
                Browse products <ArrowDown size={16} />
              </Link>
            </PrimaryButton>
          </div>
          <Link
            href="/product/huddle"
            className="group relative block aspect-[1.85]"
          >
            <Image
              src="/media/products/3d/huddle-table/hero.webp"
              alt="Explore the HUDDLE collaboration table"
              fill
              priority
              sizes="(min-width:768px) 45vw,90vw"
              className="object-contain drop-shadow-xl group-hover:scale-105 motion-safe:transition-transform motion-safe:duration-500"
            />
            <span className="absolute right-0 bottom-0 text-xs font-semibold tracking-widest">
              HUDDLE ↗
            </span>
          </Link>
        </div>
      </section>
      <Suspense
        fallback={
          <Container className="py-10">
            <ProductBrowserSkeleton />
          </Container>
        }
      >
        <Catalogue />
      </Suspense>
      <ProjectCta
        title="Need help choosing"
        accent="the right product?"
        primaryAction={{
          href: routes.designSupport,
          label: "Explore Design Support",
        }}
      />
    </main>
  );
}
