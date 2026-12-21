import "server-only";
import { cache } from "react";
import { z } from "zod";
import { wordpressQuery } from "./wordpress";

const filterFieldSchema = z.enum(["series", "space", "sector"]);
const actionHref = z.string().transform((value) => {
  const href = value.trim();
  if (/^\/(?![\/\\])/.test(href) && !/[\\\s]/.test(href)) return href;
  if (/^#[a-z][\w-]*$/i.test(href)) return href;
  if (!/^https?:\/\//i.test(href)) return "";
  try {
    return new URL(href).href;
  } catch {
    return "";
  }
});

const collectionConfigSchema = z.object({
  product: z.object({
    enabled: z.boolean(),
    eyebrow: z.string(),
    title: z.string(),
    description: z.string(),
    searchPlaceholder: z.string(),
    searchEnabled: z.boolean(),
    slugs: z.array(z.string()),
  }),
  filters: z.object({
    enabled: z.boolean(),
    fields: z.array(
      z.object({
        field: filterFieldSchema,
        label: z.string(),
      }),
    ),
  }),
  faq: z.object({
    enabled: z.boolean(),
    eyebrow: z.string(),
    title: z.string(),
    description: z.string(),
    items: z.array(
      z.object({
        question: z.string().min(1),
        answer: z.string().min(1),
      }),
    ),
  }),
  accessories: z.object({
    enabled: z.boolean(),
    eyebrow: z.string(),
    title: z.string(),
    description: z.string(),
    slugs: z.array(z.string()),
  }),
  related: z.object({
    enabled: z.boolean(),
    eyebrow: z.string(),
    title: z.string(),
    familySlugs: z.array(z.string()),
    limit: z.number().int().min(1).max(20),
  }),
  cta: z.object({
    enabled: z.boolean(),
    eyebrow: z.string(),
    title: z.string(),
    description: z.string(),
    primaryLabel: z.string(),
    primaryHref: actionHref,
    secondaryLabel: z.string(),
    secondaryHref: actionHref,
  }),
});

const collectionQuery = `
  query CollectionSettings($slug: String!) {
    onespaceCollectionSettings(slug: $slug)
  }
`;

export type CollectionPageConfig = z.infer<typeof collectionConfigSchema>;

export const getWordPressCollectionConfig = cache(
  async (slug: string): Promise<CollectionPageConfig | null> => {
    try {
      const data = await wordpressQuery<{
        onespaceCollectionSettings: string | null;
      }>(collectionQuery, { slug });
      if (!data.onespaceCollectionSettings) return null;
      const parsed = collectionConfigSchema.safeParse(
        JSON.parse(data.onespaceCollectionSettings),
      );
      return parsed.success ? parsed.data : null;
    } catch (error) {
      if (
        error instanceof Error &&
        /Cannot query field "onespaceCollectionSettings"/.test(error.message)
      ) {
        return null;
      }
      console.error(`Unable to read WordPress collection ${slug}`, error);
      return null;
    }
  },
);
