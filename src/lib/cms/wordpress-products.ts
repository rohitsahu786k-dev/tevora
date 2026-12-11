import "server-only";

import { cache } from "react";
import { z } from "zod";
import { productFamilies, products } from "@/content";
import { getProductDetailContent } from "@/content/product-detail-content";
import { wordpressMediaUrl, wordpressOrigin } from "@/lib/cms/wordpress";
import type { Product } from "@/types/content";

const strings = z.array(z.object({ value: z.string() })).nullish();
const attachment = z.object({
  id: z.number(),
  source_url: z.string(),
  alt_text: z.string().optional(),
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
    data_status: z.literal("verified"),
    product_status: z
      .enum(["concept", "coming-soon", "available", "discontinued"])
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
  const title = record.title.rendered.replace(/<[^>]*>/g, "").trim();
  if (!title) return null;
  const image = mediaImage(record._embedded?.["wp:featuredmedia"]?.[0]);
  const features = values(acf.key_features);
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
    useCases: [],
    heroMedia: image ? { type: "image", image } : null,
    gallery: [],
    featureStories: [],
    keyFeatures: features,
    features,
    technicalSpecifications: (acf.technical_specifications ?? []).map(
      ({ name, items }) => ({
        name,
        items: (items ?? []).filter(({ verified, value }) => verified && value),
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
    cableManagement: null,
    ventilation: null,
    cooling: null,
    serviceAccess: null,
    accessibility: null,
    mobility: null,
    heightAdjustment: null,
    powerAndData: null,
    finishes: [],
    variants: values(acf.variants),
    compatibleAccessories: values(acf.compatible_accessories),
    supportedSpaces: values(acf.supported_spaces),
    supportedSectors: values(acf.supported_sectors),
    standards: [],
    certifications: [],
    sustainability: [],
    downloads: [],
    configurable: fallback?.configurable ?? false,
    customisable: fallback?.customisable ?? false,
    enquiryOnly: fallback?.enquiryOnly ?? true,
    productStatus: acf.product_status ?? "placeholder",
    seo: {
      title,
      description: acf.summary,
      noIndex: record.yoast_head_json?.robots?.index === "noindex",
    },
    dataStatus: "verified",
    wordpress: true,
  };
}

async function request(path: string, parameters: URLSearchParams) {
  const url = new URL(path, wordpressOrigin);
  url.search = parameters.toString();
  const response = await fetch(url, {
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok)
    throw new Error(`WordPress catalog HTTP ${response.status}`);
  return response;
}

const getPublishedProducts = cache(async () => {
  const records = new Map<
    string,
    { record: Record; product: CatalogProduct }
  >();
  try {
    for (let page = 1, totalPages = 1; page <= totalPages; page++) {
      const response = await request(
        "/wp-json/wp/v2/onespace_product",
        new URLSearchParams({
          status: "publish",
          per_page: "100",
          page: String(page),
          _embed: "wp:featuredmedia",
          _fields:
            "slug,status,title,content.protected,featured_media,acf,_links,_embedded,yoast_head_json",
        }),
      );
      const rows = z.array(z.unknown()).parse(await response.json());
      for (const row of rows) {
        const parsed = productRecord.safeParse(row);
        if (!parsed.success) continue;
        const product = mapProduct(parsed.data);
        if (product)
          records.set(product.slug, { record: parsed.data, product });
      }
      totalPages = Number(response.headers.get("x-wp-totalpages") ?? 1);
    }
    return records;
  } catch (error) {
    console.error("Unable to read published WordPress products", error);
    return new Map<string, { record: Record; product: CatalogProduct }>();
  }
});

export async function getStorefrontProducts(): Promise<CatalogProduct[]> {
  const published = await getPublishedProducts();
  const existing = new Set(products.map(({ slug }) => slug));
  return [
    ...products.map(
      (product) => published.get(product.slug)?.product ?? product,
    ),
    ...[...published.values()]
      .map(({ product }) => product)
      .filter(({ slug }) => !existing.has(slug)),
  ];
}

export async function getStorefrontProduct(
  slug: string,
): Promise<CatalogProduct | undefined> {
  const published = (await getPublishedProducts()).get(slug);
  return (
    published?.product ?? products.find((product) => product.slug === slug)
  );
}

export async function getStorefrontProductDetail(product: Product) {
  const fallback = getProductDetailContent(product);
  const acf = (await getPublishedProducts()).get(product.slug)?.record.acf;
  if (!acf) return { detail: fallback, gallery: [] };

  const ids = [
    ...new Set(
      [
        acf.hero_media?.image,
        ...(acf.feature_stories ?? []).map((story) => story.media?.image),
        ...(acf.gallery ?? []).map((view) => view.image),
      ].filter((id): id is number => typeof id === "number" && id > 0),
    ),
  ];
  const media = new Map<number, Attachment>();
  if (ids.length) {
    try {
      const chunks = Array.from(
        { length: Math.ceil(ids.length / 100) },
        (_, index) => ids.slice(index * 100, (index + 1) * 100),
      );
      const results = await Promise.all(
        chunks.map(async (chunk) => {
          const response = await request(
            "/wp-json/wp/v2/media",
            new URLSearchParams({
              include: chunk.join(","),
              per_page: "100",
              _fields: "id,source_url,alt_text",
            }),
          );
          return z.array(attachment).parse(await response.json());
        }),
      );
      for (const item of results.flat()) media.set(item.id, item);
    } catch (error) {
      console.error("Unable to read WordPress product media", error);
    }
  }
  const image = (id?: number | false | null) =>
    typeof id === "number" ? mediaImage(media.get(id)) : null;
  const featured = image(acf.hero_media?.image) ?? product.heroMedia?.image;
  const heroMedia = featured?.src ?? fallback.heroMedia;
  return {
    detail: {
      introduction: acf.introduction || fallback.introduction,
      users: acf.intended_users || fallback.users,
      technology: acf.technology_context || fallback.technology,
      problem: acf.problem_addressed || fallback.problem,
      heroMedia,
      heroAlt: featured?.alt || fallback.heroAlt,
      featureStories: acf.feature_stories?.length
        ? acf.feature_stories.map((story) => ({
            title: story.title,
            explanation: story.description,
            topic: story.topic || "Technology integration",
            technicalNote: story.technical_note || undefined,
            media: image(story.media?.image)?.src ?? heroMedia,
          }))
        : fallback.featureStories,
    },
    gallery: (acf.gallery ?? []).flatMap((view) => {
      const asset = image(view.image);
      return asset
        ? [{ src: asset.src, alt: asset.alt, label: view.title ?? undefined }]
        : [];
    }),
  };
}
