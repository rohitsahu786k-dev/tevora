import { RelatedCarousel } from "@/components/products/single/related-carousel";
import { productFamilies } from "@/content";
import { routes } from "@/lib/routes";
import { Fragment, type ComponentProps, type ReactNode } from "react";
import { ProductActionBar } from "@/components/products/product-action-bar";
import { DesignStudio } from "./design-studio";
import {
  EngineeringBlueprintSection,
  ModelComparisonStrip,
  StickyFeatureStory,
} from "./flagship-experiences";
import { ProductFaqSection } from "./product-faq";
import { ProductSubnav, type SubnavLink } from "./product-subnav";
import { AccessoryRail } from "./sections/accessories-section";
import { DownloadsSection } from "./sections/downloads-section";
import { FinalCta } from "./sections/final-cta-section";
import { OverviewSection } from "./sections/overview-section";
import { RelatedRange } from "./sections/related-range-section";
import { SpecsSection } from "./sections/specs-section";

type DynamicProductSectionsProps = {
  productSlug: string;
  accessory?: boolean;
  productName: string;
  configurable?: boolean;
  modelNames?: Record<string, string>;
  defaultModelId?: string | null;
  overview?: ComponentProps<typeof OverviewSection>;
  design?: ComponentProps<typeof DesignStudio>;
  comparison?: ComponentProps<typeof ModelComparisonStrip>;
  features?: ComponentProps<typeof StickyFeatureStory>;
  engineering?: ComponentProps<typeof EngineeringBlueprintSection>;
  specs?: ComponentProps<typeof SpecsSection>;
  accessories?: ComponentProps<typeof AccessoryRail>;
  faq?: ComponentProps<typeof ProductFaqSection>;
  downloads?: ComponentProps<typeof DownloadsSection>;
  related?: ComponentProps<typeof RelatedRange>;
  cta?: ComponentProps<typeof FinalCta>;
};

type SectionDefinition = {
  key: string;
  node: ReactNode;
  nav?: SubnavLink;
};

/**
 * The single section renderer for product-detail pages. A section exists only
 * when its data object exists, and the sticky navigation is derived from the
 * same registry so it can never link to missing content.
 */
export function DynamicProductSections({
  productSlug,
  accessory,
  productName,
  configurable,
  modelNames,
  defaultModelId,
  overview,
  design,
  comparison,
  features,
  engineering,
  specs,
  accessories,
  faq,
  downloads,
  related,
  cta,
}: DynamicProductSectionsProps) {
  const sections: SectionDefinition[] = [];

  if (overview)
    sections.push({
      key: "overview",
      nav: { id: "overview", label: accessory ? "Compatibility" : "Overview" },
      node: <OverviewSection {...overview} />,
    });
  if (design)
    sections.push({
      key: "design",
      nav: {
        id: "design",
        label:
          design.models.length || design.managedModels.length
            ? "3D Studio"
            : "Design",
      },
      node: <DesignStudio {...design} />,
    });
  if (comparison)
    sections.push({
      key: "comparison",
      node: <ModelComparisonStrip {...comparison} />,
    });
  if (features)
    sections.push({
      key: "features",
      nav: { id: "features", label: "Features" },
      node: <StickyFeatureStory {...features} />,
    });
  if (engineering)
    sections.push({
      key: "engineering",
      nav: { id: "engineering", label: "Engineering" },
      node: <EngineeringBlueprintSection {...engineering} />,
    });
  if (specs)
    sections.push({
      key: "specs",
      nav: { id: "specs", label: "Specs" },
      node: <SpecsSection {...specs} />,
    });
  const accessorySection: SectionDefinition = {
    key: "accessories",
    nav: {
      id: "accessories",
      label: accessory ? "Related accessories" : "Accessories",
    },
    node: accessories && <AccessoryRail {...accessories} />,
  };
  if (accessories && !accessory) sections.push(accessorySection);
  if (faq)
    sections.push({
      key: "faq",
      nav: { id: "faq", label: accessory ? "Installation & resources" : "FAQ" },
      node: <ProductFaqSection {...faq} />,
    });
  if (downloads)
    sections.push({
      key: "resources",
      nav: { id: "resources", label: "Downloads" },
      node: <DownloadsSection {...downloads} />,
    });
  if (productSlug === "huddle-table")
    sections.push({
      key: "furniture",
      node: (
        <RelatedCarousel
          id="furniture"
          title="More ONESPACE furniture"
          noun="family"
          nounPlural="families"
          items={[
            ["Display frame with shelves", "display-stands"],
            ["Kiosk with front panel openings", "interactive-kiosks"],
            ["Kiosk with a wood accent", "interactive-kiosks"],
            ["Display cart with storage", "mobile-av-carts"],
            ["Display cart with open equipment bay", "mobile-av-carts"],
            ["Media wall with low cabinets", "media-walls-space-dividers"],
            ["Freestanding black kiosk", "interactive-kiosks"],
            ["Dual display cart", "mobile-av-carts"],
          ].flatMap(([label, slug], index) => {
            const family = productFamilies.find((f) => f.slug === slug);
            if (!family) return [];
            return [
              {
                slug: `${family.slug}-${index}`,
                name: label,
                src: `/media/products/huddle-table/${10002 + index}.webp`,
                alt: label,
                use: family.name,
                detail: family.shortDescription,
                href: routes.productFamily(family.slug),
              },
            ];
          })}
        />
      ),
    });
  if (related && !accessory)
    sections.push({ key: "related", node: <RelatedRange {...related} /> });
  if (accessory && accessories) sections.push(accessorySection);
  if (cta) sections.push({ key: "cta", node: <FinalCta {...cta} /> });

  const links = sections.flatMap(({ nav }) => (nav ? [nav] : []));

  return (
    <>
      {links.length > 0 && (
        <ProductSubnav
          accessory={accessory}
          productSlug={productSlug}
          productName={productName}
          links={links}
          modelNames={modelNames}
          defaultModelId={defaultModelId}
        />
      )}
      {sections.map(({ key, node }) => (
        <Fragment key={key}>{node}</Fragment>
      ))}
      <ProductActionBar
        accessory={accessory}
        productName={productName}
        productSlug={productSlug}
        configurable={configurable}
        hasDownloads={Boolean(downloads)}
        className="lg:hidden"
      />
    </>
  );
}
