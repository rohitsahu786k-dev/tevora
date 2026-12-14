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
      nav: { id: "overview", label: "Overview" },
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
  if (accessories)
    sections.push({
      key: "accessories",
      nav: { id: "accessories", label: "Accessories" },
      node: <AccessoryRail {...accessories} />,
    });
  if (faq)
    sections.push({
      key: "faq",
      nav: { id: "faq", label: "FAQ" },
      node: <ProductFaqSection {...faq} />,
    });
  if (downloads)
    sections.push({
      key: "resources",
      nav: { id: "resources", label: "Downloads" },
      node: <DownloadsSection {...downloads} />,
    });
  if (related)
    sections.push({ key: "related", node: <RelatedRange {...related} /> });
  if (cta) sections.push({ key: "cta", node: <FinalCta {...cta} /> });

  const links = sections.flatMap(({ nav }) => (nav ? [nav] : []));

  return (
    <>
      {links.length > 0 && (
        <ProductSubnav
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
        productName={productName}
        productSlug={productSlug}
        configurable={configurable}
        hasDownloads={Boolean(downloads)}
        className="lg:hidden"
      />
    </>
  );
}
