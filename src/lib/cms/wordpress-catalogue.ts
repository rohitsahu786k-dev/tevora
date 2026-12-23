import collection from "@/content/collection.json";
import { publicPrice } from "./catalogue-pricing";
import { readWordPress } from "@/lib/cms/read-wordpress";
import "server-only";
import { cache } from "react";
import { z } from "zod";
import { accessories, productFamilies, sectors, spaces } from "@/content";
import { wordpressMediaUrl, wordpressOrigin } from "./wordpress";
import { requestWordPressProductData } from "./wordpress-products";
import {
  normalizeModel,
  normalizeModelCollection,
  collectMediaIds,
  type MediaLookup,
  type MediaRecord,
} from "@/lib/products/experience";
import type { CatalogueProduct, Facet } from "@/lib/products/catalogue";
import { stripHtml } from "./post-format";

const rowSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  status: z.literal("publish"),
  date: z.string().optional(),
  featured_media: z.number().optional(),
  menu_order: z.number().optional(),
  title: z.object({ rendered: z.string() }),
  content: z.object({ protected: z.literal(false) }).optional(),
  acf: z.record(z.string(), z.unknown()).nullish(),
  catalogue_terms: z.record(z.string(), z.array(z.string())).optional(),
  catalogue_pricing: publicPrice,
  _embedded: z.record(z.string(), z.unknown()).optional(),
});
const pageSchema = z.array(z.unknown());
const fields =
  "id,slug,status,date,menu_order,title,content.protected,featured_media,acf,catalogue_terms,catalogue_pricing,_links,_embedded";
const graphqlQuery = `query Catalogue($page: Int!) { onespaceCatalogue(page: $page) { rows totalPages } }`;
const graphqlSchema = z.object({
  data: z
    .object({
      onespaceCatalogue: z
        .object({
          rows: z.array(z.string()),
          totalPages: z.number().int().nonnegative(),
        })
        .nullable(),
    })
    .optional(),
  errors: z.array(z.object({ message: z.string() })).optional(),
});

async function readPage(page: number, restOnly: boolean) {
  if (!restOnly) {
    const url = new URL("/graphql", wordpressOrigin);
    url.searchParams.set("query", graphqlQuery);
    url.searchParams.set("variables", JSON.stringify({ page }));
    const response = await readWordPress(url, {
      next: { revalidate: 60, tags: ["onespace-products"] },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok)
      throw new Error(`Catalogue GraphQL HTTP ${response.status}`);
    const parsed = graphqlSchema.parse(await response.json());
    const result = parsed.data?.onespaceCatalogue;
    if (result && !parsed.errors?.length)
      return {
        rows: result.rows.map((row) => JSON.parse(row) as unknown),
        totalPages: result.totalPages,
        rest: false,
      };
    if (
      !parsed.errors?.some(({ message }) =>
        /Cannot query field.*onespaceCatalogue/i.test(message),
      )
    ) {
      throw new Error("WordPress catalogue GraphQL query failed");
    }
  }
  const response = await requestWordPressProductData(
    "/wp-json/wp/v2/onespace_product",
    new URLSearchParams({
      status: "publish",
      page: String(page),
      per_page: "100",
      _embed: "wp:featuredmedia",
      _fields: fields,
      orderby: "date",
      order: "desc",
    }),
  );
  return {
    rows: pageSchema.parse(await response.json()),
    totalPages: Number(response.headers.get("x-wp-totalpages") ?? 1),
    rest: true,
  };
}

const labelFrom = (
  items: readonly { slug: string; id: string; name: string }[],
  value: string,
) =>
  items.find(({ slug, id }) => slug === value || id === value)?.name ??
  value.replaceAll("-", " ");
const text = (value: unknown) =>
  typeof value === "string" ? stripHtml(value).trim() : "";
const enabled = (value: unknown) =>
  value === true || value === 1 || value === "1" || value === "true";
const record = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

function labels(value: unknown): string[] {
  const values = Array.isArray(value) ? value : [value];
  return [
    ...new Set(
      values.flatMap((value) => {
        const row = record(value);
        if (row.verified === false) return [];
        const label =
          text(value) ||
          text(
            row.name ??
              row.label ??
              row.value ??
              row.title ??
              row.description ??
              row.rule,
          );
        return label &&
          !/^(none|unknown|unverified|n\/a|to be confirmed|placeholder)$/i.test(
            label,
          )
          ? [label]
          : [];
      }),
    ),
  ];
}

function image(value: unknown) {
  const row = record(value);
  const src = wordpressMediaUrl(text(row.source_url ?? row.url));
  return src ? { src, alt: text(row.alt_text ?? row.alt) } : null;
}

async function mediaLookup(ids: number[]): Promise<MediaLookup> {
  const result = new Map<number, MediaRecord>();
  await Promise.all(
    Array.from({ length: Math.ceil(ids.length / 60) }, async (_, i) => {
      const group = ids.slice(i * 60, (i + 1) * 60);
      const response = await requestWordPressProductData(
        "/wp-json/wp/v2/media",
        new URLSearchParams({
          include: group.join(","),
          per_page: String(group.length),
          _fields: "id,source_url,alt_text,mime_type",
        }),
      );
      for (const attachment of pageSchema.parse(await response.json())) {
        const row = record(attachment);
        const media = image(row);
        if (typeof row.id === "number" && media)
          result.set(row.id, {
            id: row.id,
            url: media.src,
            alt: media.alt,
            mime: text(row.mime_type) || undefined,
          });
      }
    }),
  );
  return result;
}

const loadRows = cache(async () => {
  const first = await readPage(1, false);
  if (
    !Number.isInteger(first.totalPages) ||
    first.totalPages < 0 ||
    first.totalPages > 500
  )
    throw new Error("Invalid WordPress catalogue page count");
  const raw = [...first.rows];
  for (let page = 2; page <= first.totalPages; page++)
    raw.push(...(await readPage(page, first.rest)).rows);
  return raw
    .flatMap((row) => {
      const parsed = rowSchema.safeParse(row);
      return parsed.success ? [parsed.data] : [];
    })
    .sort(
      (a, b) =>
        (a.menu_order ?? 0) - (b.menu_order ?? 0) ||
        a.title.rendered.localeCompare(b.title.rendered),
    );
});

export const getCatalogue = cache(async (): Promise<CatalogueProduct[]> => {
  const rows = await loadRows();
  const media = await mediaLookup(
    collectMediaIds(
      ...rows.flatMap((row) => {
        const heroId = record(row.acf?.hero_media).image;
        const featured = row._embedded?.["wp:featuredmedia"];
        return Array.isArray(featured) &&
          image(featured[0]) &&
          Number(heroId) === row.featured_media
          ? []
          : [heroId];
      }),
    ),
  );
  return rows.flatMap((row) => {
    const acf = row.acf ?? {};
    const terms = row.catalogue_terms ?? {};
    const item = collection[row.slug as keyof typeof collection];
    const features = labels(acf.key_features);
    const title = text(row.title.rendered);
    if (!title) return [];
    const embedded = row._embedded?.["wp:featuredmedia"];
    const attachment = media.get(Number(record(acf.hero_media).image));
    const facets: CatalogueProduct["facets"] = {
      family: labels(acf.product_family).map((value) =>
        labelFrom(productFamilies, value),
      ),
      space: labels(acf.supported_spaces).map((value) =>
        labelFrom(spaces, value),
      ),
      sector: labels(acf.supported_sectors).map((value) =>
        labelFrom(sectors, value),
      ),
      accessory: labels(acf.compatible_accessories).map((value) =>
        labelFrom(accessories, value),
      ),
      feature: features.length
        ? features
        : item && "features" in item
          ? item.features
          : [],
      finish: labels(acf.finishes),
      display: labels(acf.display_compatibility),
      mobility: labels(acf.mobility),
      height: labels(acf.height_adjustment),
    };
    for (const key of [
      "category",
      "material",
      "colour",
      "displaySize",
      "mounting",
    ] satisfies Facet[])
      facets[key] = labels(terms[key]);
    return [
      {
        slug: row.slug,
        title,
        summary: text(acf.summary) || text(acf.descriptor),
        date: row.date ?? "",
        image: attachment
          ? { src: attachment.url, alt: attachment.alt ?? "" }
          : Array.isArray(embedded)
            ? image(embedded[0])
            : null,
        facets,
        configurable: enabled(acf.configurable),
        price: row.catalogue_pricing ?? null,
      },
    ];
  });
});

export async function getCataloguePreview(slug: string) {
  const response = await requestWordPressProductData(
    "/wp-json/wp/v2/onespace_product",
    new URLSearchParams({
      slug,
      status: "publish",
      per_page: "1",
      _fields: fields,
    }),
  );
  const parsed = rowSchema.safeParse(
    pageSchema.parse(await response.json())[0],
  );
  if (!parsed.success) return null;
  const row = parsed.data;
  const acf = row.acf ?? {};
  const gallery = Array.isArray(acf.gallery) ? acf.gallery.map(record) : [];
  const models = Array.isArray(acf.product_3d_models)
    ? acf.product_3d_models.map(record)
    : [];
  const media = await mediaLookup(
    collectMediaIds(
      record(acf.hero_media).image,
      row.featured_media,
      acf.product_3d_model,
      acf.product_3d_poster,
      acf.product_usdz_model,
      ...gallery.map((item) => item.image),
      ...models.flatMap((item) => [
        item.model_file,
        item.model_poster,
        item.model_usdz,
      ]),
    ),
  );
  const name = text(row.title.rendered);
  const model =
    acf.enable_3d_viewer != null && !enabled(acf.enable_3d_viewer)
      ? null
      : (normalizeModelCollection(models, media, wordpressOrigin, name)[0]
          ?.model ?? normalizeModel(acf, media, wordpressOrigin, name));
  const galleryImages = [
    record(acf.hero_media).image,
    row.featured_media,
    ...gallery.map((item) => item.image),
  ].flatMap((value) => {
    const item = media.get(Number(value));
    return item ? [{ src: item.url, alt: item.alt ?? "" }] : [];
  });
  const specs = Array.isArray(acf.technical_specifications)
    ? acf.technical_specifications.flatMap((value) => {
        const group = record(value);
        return Array.isArray(group.items)
          ? group.items.flatMap((value) => {
              const item = record(value);
              const label = text(item.label),
                valueText = text(item.value);
              return enabled(item.verified) && label && valueText
                ? [
                    {
                      label,
                      value: [valueText, text(item.unit)]
                        .filter(Boolean)
                        .join(" "),
                    },
                  ]
                : [];
            })
          : [];
      })
    : [];
  return {
    model,
    gallery: galleryImages.filter(
      (item, i, all) => all.findIndex(({ src }) => src === item.src) === i,
    ),
    specs,
  };
}
