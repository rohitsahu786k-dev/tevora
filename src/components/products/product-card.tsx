import { formatPrice } from "@/lib/products/pricing";
import type { ReactNode } from "react";
import { SaveButton } from "./saved";
import { GuideCard, type GuideFact } from "@/components/ui/guide-card";
import { productFamilies, products, spaces, accessories } from "@/content";
import {
  productToAccessories,
  productToSpaces,
  accessoryToProducts,
} from "@/content/relationships";
import {
  accessoryConceptMediaBySlug,
  productConceptMediaBySlug,
} from "@/content/media";
import type { ContentEntry, Product, ProductFamily } from "@/types/content";
import type { CatalogueProduct } from "@/lib/products/catalogue";
import { sharedElementStyle } from "@/lib/motion/shared-elements";
import { routes } from "@/lib/routes";

const join = (values?: string[]) =>
  values?.filter(Boolean).slice(0, 2).join(" \u00b7 ");
const bySlug = new Map(products.map((p) => [p.slug, p]));
const accessoryDetails: Record<string, [string, string, string]> = {
  "display-mounting": ["Display support", "Mounting pattern", "Screen weight"],
  "camera-mounting": ["Video meetings", "Lens height", "Field of view"],
  "soundbar-mounting": [
    "Meeting room audio",
    "Bracket spacing",
    "Speaker clearance",
  ],
  "device-shelves": ["Device storage", "Shelf depth", "Airflow"],
  "rack-integration": ["AV equipment", "Rack depth", "Rear access"],
  power: ["Power distribution", "Socket type", "Outlet location"],
  connectivity: ["Device connections", "Port types", "Cable reach"],
  "cable-management": ["Cable routing", "Cable capacity", "Movement allowance"],
  mobility: ["Room changes", "Door clearance", "Floor finish"],
  security: ["Equipment protection", "Access points", "Service access"],
  accessibility: ["User access", "Reach distance", "Seated clearance"],
  "equipment-cooling": [
    "Thermal management",
    "Air intake",
    "Exhaust clearance",
  ],
};
type Shot = { src: string; alt: string };
export function FamilyCard({
  family,
  image,
}: {
  family: ProductFamily;
  image?: Shot | null;
}) {
  const first = family.series[0];
  return (
    <GuideCard
      image={
        image ??
        family.thumbnailMedia?.image ??
        (first ? productConceptMediaBySlug[first.slug] : null)
      }
      group="Product family"
      label={family.series.length + " SERIES"}
      caption="ONESPACE technology furniture"
      title={family.name}
      summary={family.shortDescription}
      facts={[
        ["Product types", join(family.productTypes)],
        ["Series", family.series.map((s) => s.name).join(" \u00b7 ")],
      ]}
      action="View Family"
      href={routes.productFamily(family.slug)}
      style={sharedElementStyle("family", family.slug)}
    />
  );
}

export function ProductCard({
  entry,
  href,
  image,
  accessory = false,
  paired = false,
  horizontal,
  actions,
  children,
  application,
  familyName,
}: {
  entry: ContentEntry | Product | CatalogueProduct;
  href: string;
  image?: Shot | null;
  accessory?: boolean;
  paired?: boolean;
  horizontal?: boolean;
  actions?: ReactNode;
  children?: ReactNode;
  application?: string;
  familyName?: string;
}) {
  const { slug, title, summary } = entry;
  const product = accessory
    ? undefined
    : "productFamily" in entry
      ? entry
      : bySlug.get(slug);
  const facets = "facets" in entry ? entry.facets : undefined;
  const family =
    familyName ||
    facets?.family?.[0] ||
    productFamilies.find((f) => f.slug === product?.family)?.name;
  const media =
    image ??
    product?.heroMedia?.image ??
    (accessory ? accessoryConceptMediaBySlug : productConceptMediaBySlug)[slug];
  const [use, fit, check] = accessoryDetails[slug] ?? [];
  const related = accessory
    ? accessoryToProducts[slug]?.map((id) => bySlug.get(id)?.name ?? id)
    : undefined;
  const rooms = product?.supportedSpaces.length
    ? product.supportedSpaces
    : productToSpaces[slug];
  const features = join(facets?.feature) || join(product?.keyFeatures);
  const extras = product?.compatibleAccessories.length
    ? product.compatibleAccessories
    : productToAccessories[slug];
  const facts: GuideFact[] = accessory
    ? [
        ["Primary application", use],
        ["Key considerations", join([fit, check])],
        ["Review with", join(related)],
      ]
    : [
        [
          "Primary application",
          application ||
            join(facets?.space) ||
            join(
              rooms?.map(
                (id) =>
                  spaces.find((s) => s.slug === id || s.id === id)?.name ?? id,
              ),
            ),
        ],
        features
          ? ["Key features", features]
          : [
              "Accessories to review",
              join(facets?.accessory) ||
                join(
                  extras?.map(
                    (id) =>
                      accessories.find((a) => a.slug === id || a.id === id)
                        ?.name ?? id,
                  ),
                ),
            ],
        [
          "Configuration",
          ("configurable" in entry ? entry.configurable : product?.configurable)
            ? "Configurable"
            : "Project review",
        ],
      ];
  return (
    <GuideCard
      image={media}
      horizontal={horizontal}
      group={accessory ? "Accessories" : family || "Products"}
      label={
        accessory
          ? paired
            ? "COMMONLY PAIRED"
            : "ACCESSORY GUIDE"
          : product?.model || "PRODUCT GUIDE"
      }
      caption={
        accessory ? "ONESPACE accessories" : "ONESPACE technology furniture"
      }
      title={title}
      summary={summary}
      facts={facts}
      action={accessory ? "View Accessory" : "View Product"}
      href={href}
      style={accessory ? undefined : sharedElementStyle("product", slug)}
      actions={
        actions ?? (
          <SaveButton accessory={accessory} slug={slug} title={title} />
        )
      }
    >
      {!accessory && "price" in entry && (
        <p className="text-accent mt-5 font-semibold">
          {formatPrice(entry.price)}
        </p>
      )}
      {children}
    </GuideCard>
  );
}
export function ProductTile({
  entry,
  reference,
}: {
  entry: ContentEntry;
  reference: string;
}) {
  return (
    <article className="motion-card border-line bg-surface grid min-h-44 content-between border p-5">
      <span className="type-model text-ink-muted">{reference}</span>
      <div>
        <h3 translate="no" className="type-product">
          {entry.title}
        </h3>
        <p className="type-body-sm text-ink-muted mt-3">{entry.summary}</p>
      </div>
    </article>
  );
}
