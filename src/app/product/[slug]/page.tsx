import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Download } from "lucide-react";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { ProductActionBar } from "@/components/products/product-action-bar";
import { ProductMediaGallery } from "@/components/products/detail/product-media-gallery";
import {
  AccessorySection,
  BenefitsSection,
  ConsultationBanner,
  FeatureShowcase,
  OptionsSection,
  RelatedProducts,
  ResourceSection,
  SpecificationSection,
  type SpecGroup,
} from "@/components/products/detail/product-sections";
import { PrimaryButton, SecondaryButton } from "@/components/ui/button";
import { Container, Section, SectionHeader } from "@/components/ui/system";
import {
  accessories,
  productFamilies,
  products,
  sectors,
  spaces,
} from "@/content";
import {
  getRelatedStorefrontProducts,
  getStorefrontProduct,
  getStorefrontProductDetail,
} from "@/lib/cms/wordpress-products";
import {
  productToAccessories,
  productToSectors,
  productToSpaces,
} from "@/content/relationships";
import { getContentBreadcrumbs } from "@/lib/navigation/content-navigation";
import { routes } from "@/lib/routes";
import { ProductJsonLd } from "@/components/seo/json-ld";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import {
  MaskedHeading,
  ProductGallery,
  ViewportReveal,
} from "@/components/motion";
import { sharedElementStyle } from "@/lib/motion/shared-elements";

const specificationGroups = [
  "Overall dimensions",
  "Display compatibility",
  "VESA compatibility",
  "Device compatibility",
  "Camera compatibility",
  "Soundbar compatibility",
  "Equipment capacity",
  "Rack capacity",
  "Power and data",
  "Cable management",
  "Ventilation",
  "Service access",
  "Mobility",
  "Height adjustment",
  "Accessibility",
  "Materials",
  "Finishes",
  "Installation",
  "Compliance",
  "Sustainability",
];
const accessoryGroupOrder = [
  "display-mounting",
  "camera-mounting",
  "soundbar-mounting",
  "device-shelves",
  "rack-integration",
  "power",
  "connectivity",
  "cable-management",
  "mobility",
  "security",
  "accessibility",
  "equipment-cooling",
];
const resourceTypes = [
  "Product brochure",
  "Technical data sheet",
  "CAD",
  "BIM",
  "Revit",
  "STEP",
  "Installation guide",
  "Care guide",
  "Finish card",
  "Certifications",
];
export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStorefrontProduct(slug);
  return product
    ? createWordPressMetadata(
        {
          title: product.seo.title,
          description: product.seo.description,
          path: routes.product(product.slug),
          noIndex: product.dataStatus !== "verified",
        },
        { type: "onespace_product", slug: product.slug },
      )
    : {};
}
export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getStorefrontProduct(slug);
  if (!product) notFound();
  const family = productFamilies.find(
    (item) => item.id === product.productFamily,
  );
  if (!family) notFound();
  const { detail, gallery, experience } =
    await getStorefrontProductDetail(product);
  const related = await getRelatedStorefrontProducts(
    product,
    experience.relatedSlugs,
  );
  const supportedSpaces = (
    product.wordpress
      ? product.supportedSpaces
      : (productToSpaces[product.slug] ?? [])
  )
    .map((item) => spaces.find((space) => space.slug === item))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const supportedSectors = (
    product.wordpress
      ? product.supportedSectors
      : (productToSectors[product.slug] ?? [])
  )
    .map((item) => sectors.find((sector) => sector.slug === item))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const mappedAccessories = new Set(
    product.wordpress
      ? product.compatibleAccessories
      : (productToAccessories[product.slug] ?? []),
  );
  const orderedAccessories = accessoryGroupOrder
    .map((item) => accessories.find((accessory) => accessory.slug === item))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  // Concept views: published gallery, or the hero and feature media.
  const conceptViews = gallery.length
    ? gallery
    : [
        {
          src: detail.heroMedia,
          alt: detail.heroAlt,
          label: "Environment",
        },
        ...detail.featureStories.map((story) => ({
          src: story.media,
          alt: `${story.title} — representative product environment`,
          label: story.title,
        })),
      ];
  // Hero gallery: hero first, then the remaining distinct views.
  const heroImages = [
    { src: detail.heroMedia, alt: detail.heroAlt },
    ...conceptViews,
  ].filter(
    (image, index, all) =>
      image.src && all.findIndex((other) => other.src === image.src) === index,
  );

  const documents = [
    ...experience.documents,
    ...(experience.model?.allowDownload
      ? [
          {
            id: "model-download",
            title: `${product.name} 3D model`,
            kind: "model" as const,
            kindLabel: "3D model",
            format: "GLB",
            href: experience.model.src,
            size: null,
          },
        ]
      : []),
  ];
  const brochure = documents.find((item) => item.kind === "brochure");
  const datasheet = documents.find((item) => item.kind === "datasheet");

  const knownGroups = specificationGroups.map((name) => ({
    name,
    items:
      product.technicalSpecifications.find(
        (group) => group.name.toLowerCase() === name.toLowerCase(),
      )?.items ?? [],
  }));
  const extraGroups = product.technicalSpecifications.filter(
    (group) =>
      group.items.length &&
      !specificationGroups.some(
        (name) => name.toLowerCase() === group.name.toLowerCase(),
      ),
  );
  const specGroups: SpecGroup[] = [...knownGroups, ...extraGroups];

  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <ProductJsonLd
        product={product}
        familyName={family.name}
        image={detail.heroMedia}
      />
      <section className="bg-surface">
        <Container className="py-8 md:py-12">
          <Breadcrumbs
            items={getContentBreadcrumbs("product", product.slug, product)}
          />
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="order-2 lg:order-1 lg:col-span-5">
              <ViewportReveal className="flex flex-col">
                <p className="type-eyebrow text-accent">{family.name}</p>
                <p className="type-series mt-6">{product.series} SERIES</p>
                <MaskedHeading
                  as="h1"
                  className="type-hero mt-4 [font-size:clamp(2.5rem,4.6vw,4.75rem)]! text-balance"
                  delay={0.08}
                >
                  {product.name}
                </MaskedHeading>
                <p className="type-body-lg text-ink-muted mt-5">
                  {product.descriptor}
                </p>
                {product.keyFeatures.length > 0 && (
                  <ul className="type-body-sm mt-6 grid gap-2">
                    {product.keyFeatures.map((feature) => (
                      <li key={feature} className="flex gap-3">
                        <span
                          aria-hidden
                          className="bg-accent mt-2 size-1.5 shrink-0"
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>
                )}
                <dl className="border-line mt-8 grid grid-cols-2 gap-5 border-y py-5">
                  <div>
                    <dt className="type-spec-label text-ink-muted">Model</dt>
                    <dd className="type-technical mt-2">
                      {product.model ?? "Project configured"}
                    </dd>
                  </div>
                  <div>
                    <dt className="type-spec-label text-ink-muted">Status</dt>
                    <dd className="type-technical mt-2">
                      {product.productStatus === "placeholder"
                        ? "Project configured"
                        : product.productStatus}
                    </dd>
                  </div>
                </dl>
                <div className="mt-8 flex flex-wrap gap-3">
                  <PrimaryButton asChild>
                    <Link
                      href={
                        `${routes.configure}?product=${product.slug}` as never
                      }
                    >
                      Configure <ArrowRight aria-hidden className="size-4" />
                    </Link>
                  </PrimaryButton>
                  {brochure ? (
                    <SecondaryButton asChild>
                      <a href={brochure.href} download>
                        Download brochure{" "}
                        <Download aria-hidden className="size-4" />
                      </a>
                    </SecondaryButton>
                  ) : (
                    <SecondaryButton asChild>
                      <a href="#resources">
                        Downloads <Download aria-hidden className="size-4" />
                      </a>
                    </SecondaryButton>
                  )}
                  <SecondaryButton asChild>
                    <Link
                      href={
                        `${routes.contact}?product=${encodeURIComponent(product.slug)}` as never
                      }
                    >
                      Discuss Your Project
                    </Link>
                  </SecondaryButton>
                </div>
              </ViewportReveal>
            </div>
            <div className="order-1 min-w-0 lg:order-2 lg:col-span-7">
              <ProductMediaGallery
                images={heroImages}
                model={experience.model}
                productName={product.name}
                stageStyle={sharedElementStyle("product", product.slug)}
              />
            </div>
          </div>
        </Container>
      </section>
      <BenefitsSection
        blocks={[
          { label: "What it is", copy: detail.introduction },
          { label: "Who uses it", copy: detail.users },
          { label: "Technology context", copy: detail.technology },
          { label: "Problem addressed", copy: detail.problem },
        ]}
        links={[
          ...supportedSpaces.slice(0, 6).map((space) => ({
            href: routes.space(space.slug),
            label: space.name,
          })),
          ...supportedSectors.slice(0, 4).map((sector) => ({
            href: routes.sector(sector.slug),
            label: sector.name,
          })),
        ]}
      />
      <FeatureShowcase
        items={detail.featureStories.map((story) => ({
          title: story.title,
          topic: story.topic,
          body: story.explanation,
          note: story.technicalNote,
          media: story.media,
          alt: `${story.title} — representative product environment`,
        }))}
      />
      <Section tone="white">
        <Container>
          <SectionHeader
            eyebrow="Product views"
            title="Concept views for planning"
            description="These views show the intended form and integration direction so the product can be discussed clearly."
          />
          <ProductGallery items={conceptViews} />
        </Container>
      </Section>
      <OptionsSection product={product} finishes={product.finishes} />
      <SpecificationSection groups={specGroups} datasheet={datasheet} />
      <AccessorySection
        accessories={orderedAccessories}
        paired={mappedAccessories}
      />
      <ResourceSection documents={documents} resourceTypes={resourceTypes} />
      <RelatedProducts products={related} />
      <ConsultationBanner
        productName={product.name}
        productSlug={product.slug}
        image={experience.ctaImage}
      />
      <ProductActionBar productName={product.name} productSlug={product.slug} />
    </main>
  );
}
