import collection from "@/content/collection.json";
import { readWordPress } from "@/lib/cms/read-wordpress";
import "server-only";

import { publishedPrices } from "./catalogue-pricing";
import { cache } from "react";
import { z } from "zod";
import { productFamilies, products } from "@/content";
import { getProductDetailContent } from "@/content/product-detail-content";
import { wordpressMediaUrl, wordpressOrigin } from "@/lib/cms/wordpress";
import {
  collectMediaIds,
  emptyExperience,
  normalizeDocuments,
  normalizeModel,
  normalizeModelCollection,
  normalizeRelated,
  resolveFile,
  type MediaLookup,
  type MediaRecord,
  type ProductExperience,
} from "@/lib/products/experience";
import type { Product } from "@/types/content";

const strings = z.array(z.object({ value: z.string() })).nullish();
const attachment = z.object({
  id: z.number(),
  source_url: z.string(),
  alt_text: z.string().optional(),
  mime_type: z.string().optional(),
  title: z.object({ rendered: z.string() }).optional(),
  media_details: z
    .object({ filesize: z.number().nullish() })
    .passthrough()
    .nullish(),
});
// Assets (3D model, documents, related products) are read from every published
// product. The verification status is preserved for indexing and specifications.
const assetRecord = z.object({
  id: z.number(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  status: z.literal("publish"),
  content: z.object({ protected: z.literal(false) }).optional(),
  acf: z.record(z.string(), z.unknown()),
});
const mediaField = z.object({
  image: z.union([z.number(), z.literal(false)]).nullish(),
  title: z.string().nullish(),
});
const productRecord = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  status: z.literal("publish"),
  content: z.object({ protected: z.literal(false) }).optional(),
  title: z.object({ rendered: z.string().min(1) }),
  featured_media: z.number().optional(),
  acf: z.object({
    data_status: z.enum(["placeholder", "verified"]),
    product_status: z
      .enum([
        "concept",
        "coming-soon",
        "available",
        "discontinued",
        "placeholder",
      ])
      .nullish(),
    product_family: z.string(),
    summary: z.string().min(1),
    series: z.string().nullish(),
    model: z.string().nullish(),
    descriptor: z.string().nullish(),
    overview: z.string().nullish(),
    introduction: z.string().nullish(),
    intended_users: z.string().nullish(),
    technology_context: z.string().nullish(),
    problem_addressed: z.string().nullish(),
    configurable: z.boolean().nullish(),
    customisable: z.boolean().nullish(),
    enquiry_only: z.boolean().nullish(),
    finishes: z
      .array(
        z.object({
          name: z.string().optional(),
          value: z.string().optional(),
          code: z.string().optional(),
          description: z.string().optional(),
        }),
      )
      .nullish()
      .catch(null),
    use_cases: strings,
    seo: z
      .object({
        title: z.string().nullish(),
        description: z.string().nullish(),
        no_index: z.boolean().nullish(),
      })
      .nullish(),
    cable_management: z.string().nullish(),
    ventilation: z.string().nullish(),
    cooling: z.string().nullish(),
    service_access: z.string().nullish(),
    accessibility: z.string().nullish(),
    mobility: z.string().nullish(),
    height_adjustment: z.string().nullish(),
    power_and_data: z.string().nullish(),
    supported_spaces: strings,
    supported_sectors: strings,
    compatible_accessories: strings,
    variants: strings,
    key_features: strings,
    hero_media: mediaField.nullish(),
    gallery: z.array(mediaField).nullish(),
    feature_stories: z
      .array(
        z.object({
          title: z.string().min(1),
          description: z.string().min(1),
          topic: z.string().nullish(),
          technical_note: z.string().nullish(),
          media: mediaField.nullish(),
        }),
      )
      .nullish(),
    technical_specifications: z
      .array(
        z.object({
          name: z.string().min(1),
          items: z
            .array(
              z.object({
                label: z.string().min(1),
                value: z.string().nullable(),
                unit: z.string().optional(),
                note: z.string().optional(),
                verified: z.boolean(),
              }),
            )
            .nullish(),
        }),
      )
      .nullish(),
  }),
  _embedded: z
    .object({ "wp:featuredmedia": z.array(attachment).optional() })
    .optional(),
  yoast_head_json: z
    .object({ robots: z.object({ index: z.string().optional() }).optional() })
    .nullish(),
});

type Record = z.infer<typeof productRecord>;
type Attachment = z.infer<typeof attachment>;
type CatalogProduct = Product & { wordpress?: true };

function mediaImage(media?: Attachment) {
  const src = wordpressMediaUrl(media?.source_url);
  return src
    ? { src, alt: media?.alt_text ?? "", width: null, height: null }
    : null;
}

function values(rows: z.infer<typeof strings>) {
  return rows?.map(({ value }) => value).filter(Boolean) ?? [];
}

function mapProduct(record: Record): CatalogProduct | null {
  const { acf, slug } = record;
  const family = productFamilies.find(
    (item) => item.slug === acf.product_family,
  );
  if (!family) return null;
  const fallback = products.find((item) => item.slug === slug);
  // A placeholder may supply an existing listing, never publish a new one.
  if (!fallback && acf.data_status !== "verified") return null;
  const title = record.title.rendered.replace(/<[^>]*>/g, "").trim();
  if (!title) return null;
  const image = mediaImage(record._embedded?.["wp:featuredmedia"]?.[0]);
  const item = collection[slug as keyof typeof collection];
  const features = values(acf.key_features);
  if (!features.length && item && "features" in item)
    features.push(...item.features);
  return {
    id: fallback?.id ?? `product-${slug}`,
    slug,
    title,
    name: title,
    family: family.slug,
    productFamily: family.id,
    series: acf.series || fallback?.series || title,
    model: acf.model || null,
    descriptor: acf.descriptor || acf.summary,
    summary: acf.summary,
    overview: acf.overview || acf.summary,
    useCases: values(acf.use_cases),
    heroMedia: image ? { type: "image", image } : null,
    gallery: [],
    featureStories: [],
    keyFeatures: features,
    features,
    technicalSpecifications: (acf.technical_specifications ?? []).map(
      ({ name, items }) => ({
        name,
        items: (items ?? []).filter(
          ({ verified, value }) =>
            acf.data_status === "verified" && verified && value,
        ),
      }),
    ),
    dimensions: null,
    equipmentCapacity: null,
    rackCapacity: null,
    displayCompatibility: [],
    vesaCompatibility: [],
    deviceCompatibility: [],
    cameraCompatibility: [],
    soundbarCompatibility: [],
    cableManagement: acf.cable_management || null,
    ventilation: acf.ventilation || null,
    cooling: acf.cooling || null,
    serviceAccess: acf.service_access || null,
    accessibility: acf.accessibility || null,
    mobility: acf.mobility || null,
    heightAdjustment: acf.height_adjustment || null,
    powerAndData: acf.power_and_data || null,
    finishes: (acf.finishes ?? []).flatMap((finish, index) => {
      const name = finish.name || finish.value;
      return name
        ? [
            {
              id: slug + "-finish-" + index,
              name,
              code: finish.code,
              description: finish.description,
            },
          ]
        : [];
    }),
    variants: values(acf.variants),
    compatibleAccessories: values(acf.compatible_accessories),
    supportedSpaces: values(acf.supported_spaces),
    supportedSectors: values(acf.supported_sectors),
    standards: [],
    certifications: [],
    sustainability: [],
    downloads: [],
    configurable: acf.configurable ?? fallback?.configurable ?? false,
    customisable: acf.customisable ?? fallback?.customisable ?? false,
    enquiryOnly: acf.enquiry_only ?? fallback?.enquiryOnly ?? true,
    productStatus: acf.product_status ?? "placeholder",
    seo: {
      title: acf.seo?.title || title,
      description: acf.seo?.description || acf.summary,
      noIndex:
        acf.seo?.no_index ||
        record.yoast_head_json?.robots?.index === "noindex",
    },
    dataStatus: acf.data_status,
    wordpress: true,
  };
}

const productTag = "onespace-products";

export async function requestWordPressProductData(
  path: string,
  parameters: URLSearchParams,
) {
  const url = new URL(path, wordpressOrigin);
  url.search = parameters.toString();
  const response = await readWordPress(url, {
    next: { revalidate: 60, tags: [productTag] },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok)
    throw new Error(`WordPress catalog HTTP ${response.status}`);
  return response;
}

const getProductRows = cache(async () => {
  const rows: unknown[] = [];
  try {
    for (let page = 1, totalPages = 1; page <= totalPages; page++) {
      const response = await requestWordPressProductData(
        "/wp-json/wp/v2/onespace_product",
        new URLSearchParams({
          status: "publish",
          per_page: "100",
          page: String(page),
          _embed: "wp:featuredmedia",
          _fields:
            "id,slug,status,title,content.protected,featured_media,acf,catalogue_pricing,_links,_embedded,yoast_head_json",
        }),
      );
      rows.push(...z.array(z.unknown()).parse(await response.json()));
      totalPages = Number(response.headers.get("x-wp-totalpages") ?? 1);
    }
  } catch (error) {
    console.error("Unable to read published WordPress products", error);
    return [];
  }
  return rows;
});

const getPublishedProducts = cache(async () => {
  const records = new Map<
    string,
    { record: Record; product: CatalogProduct }
  >();
  for (const row of await getProductRows()) {
    const parsed = productRecord.safeParse(row);
    if (!parsed.success) continue;
    const product = mapProduct(parsed.data);
    if (product) records.set(product.slug, { record: parsed.data, product });
  }
  return records;
});

const getProductAssetRows = cache(async () => {
  const bySlug = new Map<string, z.infer<typeof assetRecord>>();
  for (const row of await getProductRows()) {
    const parsed = assetRecord.safeParse(row);
    if (parsed.success) bySlug.set(parsed.data.slug, parsed.data);
  }
  return bySlug;
});

export const getStorefrontProducts = cache(
  async (): Promise<CatalogProduct[]> => {
    const prices = publishedPrices(await getProductRows());
    const published = await getPublishedProducts();
    // Load the selected WordPress posters once for cards, related links and social metadata.
    const assets = await getProductAssetRows();
    const posterIds = new Map<string, number>();
    for (const [slug, row] of assets) {
      const id = row.acf.product_3d_poster;
      if (typeof id === "number" && id > 0) posterIds.set(slug, id);
    }
    const posters = await fetchMedia([...new Set(posterIds.values())]);
    const existing = new Set(products.map(({ slug }) => slug));
    return [
      ...products.map(
        (product) => published.get(product.slug)?.product ?? product,
      ),
      ...[...published.values()]
        .map(({ product }) => product)
        .filter(({ slug }) => !existing.has(slug)),
    ].map((product) => {
      const id = posterIds.get(product.slug);
      const poster = id && mediaImage(posters.get(id));
      return {
        ...product,
        heroMedia: poster
          ? { type: "image" as const, image: poster }
          : product.heroMedia,
        price: prices.get(product.slug) ?? null,
      };
    });
  },
);

/** Latest WordPress products first, followed by catalog fallbacks. */
export async function getLatestStorefrontProducts(
  limit = 20,
  excludeSlugs: string[] = [],
): Promise<CatalogProduct[]> {
  const published = await getPublishedProducts();
  const excluded = new Set(excludeSlugs);
  const all = await getStorefrontProducts();
  const bySlug = new Map(all.map((product) => [product.slug, product]));
  return [
    ...Array.from(published.keys(), (slug) => bySlug.get(slug)!),
    ...all.filter((product) => !published.has(product.slug)).reverse(),
  ]
    .filter(({ slug }) => !excluded.has(slug))
    .slice(0, Math.max(0, limit));
}

export async function getStorefrontProduct(
  slug: string,
): Promise<CatalogProduct | undefined> {
  return (await getStorefrontProducts()).find(
    (product) => product.slug === slug,
  );
}

async function fetchMedia(ids: number[]) {
  const media = new Map<number, Attachment>();
  if (!ids.length) return media;
  try {
    const chunks = Array.from(
      { length: Math.ceil(ids.length / 100) },
      (_, index) => ids.slice(index * 100, (index + 1) * 100),
    );
    const results = await Promise.all(
      chunks.map(async (chunk) => {
        const response = await requestWordPressProductData(
          "/wp-json/wp/v2/media",
          new URLSearchParams({
            include: chunk.join(","),
            per_page: "100",
            _fields: "id,source_url,alt_text,mime_type,title,media_details",
          }),
        );
        return z.array(attachment).parse(await response.json());
      }),
    );
    for (const item of results.flat()) media.set(item.id, item);
  } catch (error) {
    console.error("Unable to read WordPress product media", error);
  }
  return media;
}

function mediaRecords(media: Map<number, Attachment>): MediaLookup {
  const records = new Map<number, MediaRecord>();
  for (const [id, item] of media) {
    const url = wordpressMediaUrl(item.source_url);
    if (!url) continue;
    records.set(id, {
      id,
      url,
      alt: item.alt_text,
      mime: item.mime_type,
      size: item.media_details?.filesize ?? null,
      title: item.title?.rendered.replace(/<[^>]*>/g, "").trim(),
    });
  }
  return records;
}

export async function getStorefrontProductDetail(product: Product) {
  const fallback = getProductDetailContent(product);
  const acf = (await getPublishedProducts()).get(product.slug)?.record.acf;
  const assets = (await getProductAssetRows()).get(product.slug);
  const assetFields = assets?.acf ?? {};
  const modelRows = Array.isArray(assetFields.product_3d_models)
    ? assetFields.product_3d_models
    : [];

  const ids = [
    ...new Set([
      ...[
        acf?.hero_media?.image,
        ...(acf?.feature_stories ?? []).map((story) => story.media?.image),
        ...(acf?.gallery ?? []).map((view) => view.image),
      ].filter((id): id is number => typeof id === "number" && id > 0),
      ...collectMediaIds(
        assetFields.product_3d_model,
        assetFields.product_usdz_model,
        assetFields.product_3d_poster,
        assetFields.cta_background_image,
        ...modelRows.flatMap((value) => {
          const row = value as Record_ | null;
          return [row?.model_file, row?.model_poster, row?.model_usdz];
        }),
        ...modelRows.flatMap((value) => {
          const row = value as Record_ | null;
          return Array.isArray(row?.model_hotspots)
            ? row.model_hotspots.map(
                (hotspot) => (hotspot as Record_ | null)?.image,
              )
            : [];
        }),
        ...(Array.isArray(assetFields.model_hotspots)
          ? assetFields.model_hotspots.map(
              (row) => (row as Record_ | null)?.image,
            )
          : []),
        ...(Array.isArray(assetFields.downloads)
          ? assetFields.downloads.map(
              (row) =>
                (row as Record_ | null)?.file ??
                (row as Record_ | null)?.document ??
                (row as Record_ | null)?.attachment ??
                (row as Record_ | null)?.url,
            )
          : []),
      ),
    ]),
  ];
  const media = await fetchMedia(ids);
  const lookup = mediaRecords(media);

  const experience = assets
    ? await buildExperience(product, assets.acf, lookup)
    : emptyExperience;

  if (!acf)
    return { detail: fallback, gallery: fallback.gallery ?? [], experience };

  const image = (id?: number | false | null) =>
    typeof id === "number" ? mediaImage(media.get(id)) : null;
  const featured = image(acf.hero_media?.image) ?? product.heroMedia?.image;
  const heroMedia = featured?.src ?? fallback.heroMedia;
  return {
    detail: {
      introduction: acf.introduction || product.overview || product.summary,
      users: acf.intended_users || "",
      technology: acf.technology_context || "",
      problem: acf.problem_addressed || "",
      heroMedia,
      heroAlt: featured?.alt || fallback.heroAlt,
      featureStories: acf.feature_stories?.length
        ? acf.feature_stories.map((story) => ({
            title: story.title,
            explanation: story.description,
            topic: story.topic || "Technology integration",
            technicalNote:
              acf.data_status === "verified"
                ? story.technical_note || undefined
                : undefined,
            media: image(story.media?.image)?.src ?? heroMedia,
          }))
        : [],
    },
    gallery: [
      ...(acf.gallery ?? []).flatMap((view) => {
        const asset = image(view.image);
        return asset
          ? [{ src: asset.src, alt: asset.alt, label: view.title ?? undefined }]
          : [];
      }),
      ...(fallback.gallery ?? []),
    ],
    experience,
  };
}

type Record_ = { [key: string]: unknown };

async function buildExperience(
  product: Product,
  acf: Record_,
  media: MediaLookup,
): Promise<ProductExperience> {
  const idToSlug = new Map<number, string>();
  for (const [slug, row] of await getProductAssetRows())
    idToSlug.set(row.id, slug);
  const ctaImage = resolveFile(acf.cta_background_image, media);
  const models = normalizeModelCollection(
    acf.product_3d_models,
    media,
    wordpressOrigin,
    product.name,
  );
  const legacyModel = normalizeModel(acf, media, wordpressOrigin, product.name);
  return {
    model: models[0]?.model ?? legacyModel,
    models,
    documents: [
      ...normalizeDocuments(acf.downloads, media, wordpressOrigin, {
        allowModel:
          acf.allow_model_download === true ||
          models.some((item) => item.model.allowDownload),
      }),
      ...models.flatMap((item) =>
        item.model.allowDownload
          ? [
              {
                id: `model-${item.id}`,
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
    ],
    relatedSlugs: normalizeRelated(
      acf.related_products,
      idToSlug,
      product.slug,
    ),
    ctaImage: ctaImage
      ? { src: ctaImage.url, alt: ctaImage.alt || `${product.name} in context` }
      : null,
  };
}

/** Editor-chosen related products first, then products from the same family. */
export async function getRelatedStorefrontProducts(
  product: Product,
  relatedSlugs: string[],
  limit = 4,
): Promise<CatalogProduct[]> {
  const catalog = (await getStorefrontProducts()).filter(
    ({ slug }) => slug !== product.slug,
  );
  const chosen = relatedSlugs.flatMap((slug) => {
    const match = catalog.find((item) => item.slug === slug);
    return match ? [match] : [];
  });
  const sameFamily = catalog.filter(
    (item) =>
      item.family === product.family && !relatedSlugs.includes(item.slug),
  );
  return [...chosen, ...sameFamily].slice(0, limit);
}
