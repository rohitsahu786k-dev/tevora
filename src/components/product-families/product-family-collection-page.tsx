import Link from "@/components/navigation/page-link";
import { Suspense, type ComponentType } from "react";
import {
  Accessibility,
  ArrowRight,
  Cable,
  Layers3,
  Monitor,
  MoveVertical,
  Fan,
  Plug,
  Settings2,
  Wrench,
} from "lucide-react";
import { ProjectCta } from "@/components/layout/project-cta";
import {
  HeroStudioImage,
  InnerPageHero,
} from "@/components/layout/inner-page-hero";
import { ProductBrowser } from "@/components/products/product-browser";
import { ProductBrowserSkeleton } from "@/components/products/product-browser-skeleton";
import { ProductFaqSection } from "@/components/products/showcase/product-faq";
import { AccessoryRail } from "@/components/products/showcase/sections/accessories-section";
import {
  RelatedRange,
  type RelatedItem,
} from "@/components/products/showcase/sections/related-range-section";
import { PrimaryButton, SecondaryButton } from "@/components/ui/button";
import { Container, Section, SectionHeader } from "@/components/ui/system";
import { routes } from "@/lib/routes";
import type { ProductFilterDefinition } from "@/lib/products/filtering";
import type { CollectionPageConfig } from "@/lib/cms/wordpress-collections";
import type { Accessory, Product, ProductFamily, Space } from "@/types/content";

const features: Array<{
  title: string;
  description: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}> = [
  {
    title: "AV Equipment Integration",
    description:
      "Planned accommodation for computers, microphones, controllers and audiovisual equipment.",
    icon: Settings2,
  },
  {
    title: "Power & Connectivity",
    description: "Organised pathways for power, data and device connections.",
    icon: Plug,
  },
  {
    title: "Cable Management",
    description:
      "Keep cables organised for a cleaner and more functional workspace.",
    icon: Cable,
  },
  {
    title: "Flexible Configurations",
    description:
      "Product formats designed to support different room layouts and presentation requirements.",
    icon: Wrench,
  },
  {
    title: "Accessible Design",
    description:
      "Dedicated product options supporting inclusive presentation environments.",
    icon: Accessibility,
  },
  {
    title: "Service Access & Ventilation",
    description:
      "Considered equipment access and airflow for installation and maintenance.",
    icon: Fan,
  },
];

function singularFamilyName(name: string) {
  return name.endsWith("s") ? name.slice(0, -1) : name;
}

function familyFaqs(familyName: string) {
  const lowerName = familyName.toLowerCase();
  return [
    {
      question: `What equipment can ${lowerName} accommodate?`,
      answer:
        "Configurations can be planned around displays, computers, controllers, source devices, power, data and other AV equipment required by the project.",
    },
    {
      question: "Are configurable and accessible options available?",
      answer: `Yes. Available ${lowerName} options vary by series. The right configuration depends on user needs, room layout and equipment requirements.`,
    },
    {
      question: "How are cables and service access managed?",
      answer:
        "Products provide considered pathways for cable routing, equipment access and ventilation. Final details are coordinated against the selected technology package.",
    },
    {
      question: "Can finishes and dimensions be configured?",
      answer:
        "Available configuration varies by series. The ONESPACE team can review dimensions, finishes, equipment loads and project-specific integration requirements.",
    },
    {
      question: "What information is needed to select the right model?",
      answer:
        "Share the room type, user requirements, equipment list, accessibility needs and preferred installation approach. These details help narrow the most suitable series.",
    },
  ];
}

export function ProductFamilyCollectionPage({
  family,
  products,
  definitions,
  spaceNames,
  heroImage,
  accessories,
  pairedAccessories,
  supportedSpaces,
  relatedItems,
  config,
}: {
  family: ProductFamily;
  products: Product[];
  definitions: ProductFilterDefinition[];
  spaceNames: Record<string, string>;
  heroImage?: { src: string; alt: string };
  accessories: Accessory[];
  pairedAccessories: string[];
  supportedSpaces: Space[];
  relatedItems: RelatedItem[];
  config: CollectionPageConfig | null;
}) {
  const {
    product,
    faq,
    accessories: accessorySection,
    related,
    cta,
  } = config ?? {};
  const singularName = singularFamilyName(family.name);
  const titleSplit = family.name.lastIndexOf(" ");
  const heroTitle =
    titleSplit < 0 ? (
      `${family.name}.`
    ) : (
      <>
        {family.name.slice(0, titleSplit)}{" "}
        <span className="text-ink-muted block">
          {family.name.slice(titleSplit + 1)}.
        </span>
      </>
    );
  const isPresentationStations = family.slug === "presentation-stations";
  const applications = supportedSpaces.length
    ? supportedSpaces.map((space) => space.name)
    : family.productTypes.slice(0, 8);
  const heroHighlights = isPresentationStations
    ? [
        { label: "AV Ready", icon: Monitor },
        { label: "Height Adjustable", icon: MoveVertical },
        { label: "Accessible Options", icon: Accessibility },
      ]
    : [
        { label: "Technology Ready", icon: Monitor },
        { label: `${family.series.length} Series`, icon: Layers3 },
        { label: "Project Configurable", icon: Settings2 },
      ];
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <InnerPageHero
        layout={heroImage ? "studio" : "text"}
        headingId="collection-hero-title"
        eyebrow="Product Series"
        title={heroTitle}
        description={family.shortDescription}
        media={heroImage && <HeroStudioImage {...heroImage} />}
        actions={
          <>
            <PrimaryButton asChild className="min-w-48">
              <Link
                href={
                  product?.enabled === false
                    ? routes.products
                    : "#product-collection"
                }
              >
                {product?.enabled === false
                  ? "View All Products"
                  : "Explore Series"}
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </PrimaryButton>
            <SecondaryButton asChild className="min-w-44">
              <Link href={routes.contact}>Discuss Your Project</Link>
            </SecondaryButton>
          </>
        }
        details={
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {heroHighlights.map(({ label, icon: Icon }) => (
              <li
                key={label}
                className="flex items-center gap-3 text-sm font-medium"
              >
                <Icon
                  aria-hidden
                  className="text-brand-900 size-6"
                  strokeWidth={1.6}
                />
                {label}
              </li>
            ))}
          </ul>
        }
      />

      {product?.enabled !== false && (
        <section
          id="product-collection"
          className="bg-surface scroll-mt-24 py-16 md:py-24"
        >
          <Container>
            <SectionHeader
              eyebrow={product?.eyebrow || "Explore the Range"}
              title={product?.title || `Find Your ${singularName}.`}
              description={
                product?.description ||
                `Explore our ${family.name.toLowerCase()} series designed for different spaces, technology requirements and project needs.`
              }
            />
            <Suspense fallback={<ProductBrowserSkeleton />}>
              <ProductBrowser
                products={products}
                definitions={definitions}
                familyName={family.name}
                spaceNames={spaceNames}
                searchPlaceholder={
                  product?.searchEnabled === false
                    ? undefined
                    : product?.searchPlaceholder ||
                      `Search ${family.name.toLowerCase()}...`
                }
              />
            </Suspense>
          </Container>
        </section>
      )}

      <Section>
        <Container>
          <SectionHeader
            eyebrow="Built Around Technology"
            title="Designed for Seamless Integration."
            description="Furniture designed to support presenters, educators and the technology they use every day."
          />
          <div className="border-line bg-line grid gap-px border sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ title, description, icon: Icon }, index) => (
              <article key={title} className="bg-surface min-h-64 p-6">
                <div className="flex items-center justify-between">
                  <Icon aria-hidden className="text-accent size-5" />
                  <span className="type-model text-ink-muted">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="type-h4 mt-16">{title}</h3>
                <p className="type-body-sm text-ink-muted mt-4 max-w-sm">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="dark">
        <Container>
          <SectionHeader
            eyebrow="Designed for Different Spaces"
            title={`Built for Every ${singularName} Environment.`}
          />
          <div className="grid border-t border-white/20 sm:grid-cols-2 lg:grid-cols-4">
            {applications.map((application, index) => (
              <div
                key={application}
                className="min-h-32 border-b border-white/20 py-5 pr-5 sm:odd:border-r sm:even:pl-5 lg:border-r lg:pl-5 lg:first:pl-0 lg:nth-[4n]:border-r-0"
              >
                <span className="type-model text-emerald-300">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="type-h4 mt-7">{application}</h3>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {accessorySection?.enabled !== false && (
        <AccessoryRail
          accessories={accessories}
          paired={new Set(pairedAccessories)}
          preserveOrder
          eyebrow={accessorySection?.eyebrow || undefined}
          title={accessorySection?.title || undefined}
          description={accessorySection?.description || undefined}
        />
      )}

      {related?.enabled !== false && (
        <RelatedRange
          familyName={related?.eyebrow || "Explore More"}
          title={related?.title || undefined}
          items={relatedItems}
          railLabel="Other product collections"
        />
      )}

      {faq?.enabled !== false && (
        <ProductFaqSection
          productName={family.name.toLowerCase()}
          items={faq?.items.length ? faq.items : familyFaqs(family.name)}
          eyebrow={faq?.eyebrow || undefined}
          title={faq?.title || undefined}
          description={faq?.description || undefined}
        />
      )}

      {cta?.enabled !== false && (
        <ProjectCta
          title={
            cta?.title || `Find the Right ${singularName} for Your Project.`
          }
          description={
            cta?.description ||
            `Our team can help you select and configure ${family.name.toLowerCase()} based on your space, equipment and technology requirements.`
          }
          actions={
            <>
              <PrimaryButton
                asChild
                className="shrink-0 max-md:w-full lg:px-7 lg:py-5 lg:text-base"
              >
                <Link href={(cta?.primaryHref || routes.contact) as never}>
                  {cta?.primaryLabel || "Discuss Your Project"}
                </Link>
              </PrimaryButton>
              <SecondaryButton
                asChild
                className="shrink-0 max-md:w-full lg:px-7 lg:py-5 lg:text-base"
              >
                <Link href={(cta?.secondaryHref || routes.configure) as never}>
                  {cta?.secondaryLabel || "Configure a Product"}
                </Link>
              </SecondaryButton>
            </>
          }
        />
      )}
    </main>
  );
}
