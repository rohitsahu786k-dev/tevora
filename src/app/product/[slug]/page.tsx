import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { QuoteRequestModal } from "@/components/products/quote-request-modal";
import { DynamicProductSections } from "@/components/products/showcase/dynamic-product-sections";
import { ShowcaseHero } from "@/components/products/showcase/showcase-hero";
import type { EditorialStoryItem } from "@/components/products/showcase/flagship-experiences";
import type { ModelImageMap } from "@/components/products/showcase/selected-model-preview";
import type {
  ShowcaseImage,
  SpecGroup,
} from "@/components/products/showcase/sections/types";
import {
  accessories,
  productFamilies,
  products,
  sectors,
  spaces,
} from "@/content";
import { productConceptMediaBySlug } from "@/content/media";
import { getProductShowcase } from "@/content/product-3d";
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
import { sharedElementStyle } from "@/lib/motion/shared-elements";
import {
  classifyDocument,
  documentKindLabel,
  type ProductDocument,
} from "@/lib/products/experience";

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
  const orderedAccessories = accessories
    .filter(
      (accessory) =>
        mappedAccessories.has(accessory.slug) ||
        mappedAccessories.has(accessory.id),
    )
    .sort((a, b) => {
      const aIndex = accessoryGroupOrder.indexOf(a.slug);
      const bIndex = accessoryGroupOrder.indexOf(b.slug);
      return (
        (aIndex < 0 ? Number.MAX_SAFE_INTEGER : aIndex) -
        (bIndex < 0 ? Number.MAX_SAFE_INTEGER : bIndex)
      );
    });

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

  const managedModels = experience.models.length
    ? experience.models
    : experience.model
      ? [
          {
            id: "backend-model",
            name: product.name,
            kind: family.name,
            studio: experience.model.poster,
            model: experience.model,
          },
        ]
      : [];

  const localDocuments: ProductDocument[] = product.downloads
    .filter((item) => item.file)
    .map((item) => {
      const kind = classifyDocument(item.title, item.fileFormat, item.file);
      return {
        id: item.id,
        title: item.title,
        kind,
        kindLabel: documentKindLabel(kind),
        format: item.fileFormat,
        href: item.file,
        size: item.fileSize,
      };
    });
  const documents = [
    ...experience.documents,
    ...localDocuments.filter(
      (item) =>
        !experience.documents.some(
          (existing) =>
            existing.href === item.href || existing.title === item.title,
        ),
    ),
    ...managedModels.flatMap((item) =>
      item.model.allowDownload &&
      !experience.documents.some((document) => document.href === item.model.src)
        ? [
            {
              id: `model-download-${item.id}`,
              title: `${item.name} 3D model`,
              kind: "model" as const,
              kindLabel: "3D model",
              format: "GLB",
              href: item.model.src,
              size: null,
            },
          ]
        : [],
    ),
  ].filter(
    (item, index, all) =>
      all.findIndex((candidate) => candidate.href === item.href) === index,
  );
  const brochure = documents.find((item) => item.kind === "brochure");
  const datasheet = documents.find((item) => item.kind === "datasheet");

  const specGroups: SpecGroup[] = product.technicalSpecifications.filter(
    (group) => group.items.length > 0,
  );

  const options: { title: string; items: { name: string; note?: string }[] }[] =
    [];
  if (product.model)
    options.push({ title: "Model", items: [{ name: product.model }] });
  if (product.variants.length)
    options.push({
      title: "Variants",
      items: product.variants.map((name) => ({ name })),
    });
  if (product.finishes.length)
    options.push({
      title: "Finishes",
      items: product.finishes.map(({ name, code, description }) => ({
        name: code ? `${name} (${code})` : name,
        note: description,
      })),
    });
  const projectFlags = [
    product.configurable && "Configurable for the project",
    product.customisable && "Customisation available",
  ].filter((value): value is string => Boolean(value));
  if (projectFlags.length)
    options.push({
      title: "Project options",
      items: projectFlags.map((name) => ({ name })),
    });

  // Backend-managed models win; all supplied local models remain the fallback.
  const showcase = managedModels.length ? null : getProductShowcase(product);
  const localModels = showcase?.models ?? [];
  const activeLocal =
    localModels.find((item) => item.id === showcase?.defaultId) ?? null;
  const heroModels = managedModels.length
    ? managedModels.map((item) => ({
        id: item.id,
        name: item.name,
        kind: item.kind,
        studio: item.studio ?? detail.heroMedia,
      }))
    : localModels.map(({ id, name, kind, studio }) => ({
        id,
        name,
        kind,
        studio,
      }));

  const quoteHref = `${routes.contact}?product=${encodeURIComponent(product.slug)}`;
  const configureHref = product.configurable
    ? `${routes.configure}?product=${product.slug}`
    : undefined;

  const stats = [
    supportedSpaces.length > 0 && {
      value: String(supportedSpaces.length),
      label: "Room types supported",
    },
    supportedSectors.length > 0 && {
      value: String(supportedSectors.length),
      label: "Sectors served",
    },
    orderedAccessories.length > 0 && {
      value: String(orderedAccessories.length),
      label: "Compatible accessory groups",
    },
    heroModels.length > 0
      ? heroModels.length > 1
        ? { value: String(heroModels.length), label: "Models in 3D" }
        : { value: "360°", label: "Interactive 3D view" }
      : { value: String(heroImages.length), label: "Product views" },
  ].filter((item): item is { value: string; label: string } => Boolean(item));

  const productImage: ShowcaseImage = {
    src: detail.heroMedia,
    alt: detail.heroAlt,
    mode: "studio",
  };
  const activeFrontView = activeLocal?.views.find(
    (view) => view.key === "front",
  );
  const activeLeftView = activeLocal?.views.find((view) => view.key === "left");
  const specsImage: ShowcaseImage = activeFrontView
    ? {
        src: activeFrontView.src,
        alt: `${activeLocal?.name ?? product.name}, front view`,
        mode: "cutout",
      }
    : productImage;
  const ctaImage: ShowcaseImage = activeLeftView
    ? {
        src: activeLeftView.src,
        alt: `${activeLocal?.name ?? product.name}, elevated view`,
        mode: "cutout",
      }
    : experience.ctaImage
      ? { ...experience.ctaImage, mode: "photo" }
      : productImage;

  const backendDefaultId = managedModels[0]?.id ?? null;
  const defaultModelId = backendDefaultId ?? showcase?.defaultId ?? null;
  const modelNames: Record<string, string> | undefined = heroModels.length
    ? Object.fromEntries(heroModels.map((item) => [item.id, item.name]))
    : undefined;
  const specsImagesByModel: ModelImageMap | undefined = localModels.length
    ? Object.fromEntries(
        localModels.flatMap((item) => {
          const view = item.views.find(
            (candidate) => candidate.key === "front",
          );
          return view
            ? [[item.id, { src: view.src, alt: `${item.name}, front view` }]]
            : [];
        }),
      )
    : undefined;
  const ctaImagesByModel: ModelImageMap | undefined = localModels.length
    ? Object.fromEntries(
        localModels.flatMap((item) => {
          const view = item.views.find((candidate) => candidate.key === "left");
          return view
            ? [[item.id, { src: view.src, alt: `${item.name}, elevated view` }]]
            : [];
        }),
      )
    : undefined;

  const relatedItems = related.map((item) => {
    const itemShowcase = getProductShowcase(item);
    const itemModel = itemShowcase?.models.find(
      (model) => model.id === itemShowcase.defaultId,
    );
    const media = productConceptMediaBySlug[item.slug];
    return {
      slug: item.slug,
      title: item.title,
      summary: item.summary,
      image: itemModel
        ? { src: itemModel.views[0]!.src, alt: `${itemModel.name} render` }
        : media?.kind === "image"
          ? { src: media.src, alt: media.alt }
          : null,
    };
  });

  const stories: EditorialStoryItem[] = detail.featureStories
    .filter(
      (story) =>
        story.title.trim() && story.explanation.trim() && story.media.trim(),
    )
    .map((story) => ({
      title: story.title,
      topic: story.topic,
      body: story.explanation,
      note: story.technicalNote,
      media: story.media,
      alt: `${story.title} — ${product.name}`,
      mediaMode: "studio",
    }));

  // The hero already shows the descriptor; don't repeat it as the statement.
  const sameText = (a: string, b: string) =>
    a.trim().toLowerCase() === b.trim().toLowerCase();
  const introRepeatsHero = sameText(detail.introduction, product.descriptor);
  const overviewStatement = introRepeatsHero
    ? detail.problem
    : detail.introduction;
  const overviewPillars = [
    { label: "Who it's for", copy: detail.users },
    { label: "Technology", copy: detail.technology },
    { label: "What it solves", copy: detail.problem },
  ].filter(
    (pillar, index, all) =>
      pillar.copy &&
      !sameText(pillar.copy, product.descriptor) &&
      !sameText(pillar.copy, overviewStatement) &&
      all.findIndex((other) => sameText(other.copy, pillar.copy)) === index,
  );

  const overviewLinks = [
    ...supportedSpaces.map((space) => ({
      href: routes.space(space.slug),
      label: space.name,
      kind: "Space" as const,
      slug: space.slug,
    })),
    ...supportedSectors.map((sector) => ({
      href: routes.sector(sector.slug),
      label: sector.name,
      kind: "Sector" as const,
      slug: sector.slug,
    })),
  ];
  const hasOverview = Boolean(
    overviewStatement.trim() || overviewPillars.length || overviewLinks.length,
  );
  const hasDesign = Boolean(
    managedModels.length || localModels.length || heroImages.length,
  );
  const hasEngineering = localModels.some((model) => model.views.length > 0);
  const hasSpecs = Boolean(specGroups.length || options.length);

  return (
    <main id="main-content" tabIndex={-1} className="bg-white outline-none">
      <ProductJsonLd
        product={product}
        familyName={family.name}
        image={detail.heroMedia}
      />
      <ShowcaseHero
        productSlug={product.slug}
        productName={product.name}
        eyebrow={family.name}
        descriptor={product.descriptor}
        breadcrumbs={
          <Breadcrumbs
            items={getContentBreadcrumbs("product", product.slug, product)}
          />
        }
        models={heroModels}
        defaultModelId={defaultModelId}
        image={{ src: detail.heroMedia, alt: detail.heroAlt }}
        stats={stats}
        configureHref={configureHref}
        brochureHref={brochure?.href}
        representative={!managedModels.length && localModels.length > 0}
        stageStyle={sharedElementStyle("product", product.slug)}
      />
      <DynamicProductSections
        productSlug={product.slug}
        productName={product.name}
        configurable={product.configurable}
        modelNames={modelNames}
        defaultModelId={defaultModelId}
        overview={
          hasOverview
            ? {
                statement: overviewStatement,
                pillars: overviewPillars,
                links: overviewLinks,
              }
            : undefined
        }
        design={
          hasDesign
            ? {
                productSlug: product.slug,
                productName: product.name,
                models: localModels,
                defaultModelId,
                managedModels,
                images: heroImages,
              }
            : undefined
        }
        comparison={
          localModels.length > 1
            ? {
                productSlug: product.slug,
                models: localModels,
                defaultModelId,
              }
            : undefined
        }
        features={
          stories.length
            ? { productName: product.name, items: stories }
            : undefined
        }
        engineering={
          hasEngineering
            ? {
                productSlug: product.slug,
                productName: product.name,
                models: localModels,
                defaultModelId,
              }
            : undefined
        }
        specs={
          hasSpecs
            ? {
                productSlug: product.slug,
                productName: product.name,
                groups: specGroups,
                options,
                image: specsImage,
                imagesByModel: specsImagesByModel,
                defaultModelId,
                datasheet,
                contactHref: quoteHref,
              }
            : undefined
        }
        accessories={
          orderedAccessories.length
            ? { accessories: orderedAccessories, paired: mappedAccessories }
            : undefined
        }
        downloads={documents.length ? { documents } : undefined}
        related={
          relatedItems.length
            ? { familyName: family.name, items: relatedItems }
            : undefined
        }
        cta={{
          productSlug: product.slug,
          productName: product.name,
          configureHref,
          image: ctaImage,
          imagesByModel: ctaImagesByModel,
          defaultModelId,
        }}
      />
      <QuoteRequestModal key={product.slug} productName={product.name} />
    </main>
  );
}
