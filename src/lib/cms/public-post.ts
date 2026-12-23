import { z } from "zod";
import { stripHtml } from "./post-format";
import type { WordPressPostDetail } from "./wordpress";

const rendered = z.object({ rendered: z.string() });
const term = z.object({
  taxonomy: z.string(),
  slug: z.string(),
  name: z.string(),
});
const media = z.object({
  source_url: z.string().url(),
  alt_text: z.string().optional(),
  media_details: z
    .object({ width: z.number().positive(), height: z.number().positive() })
    .optional(),
});
const schema = z.object({
  status: z.literal("publish"),
  slug: z
    .string()
    .min(1)
    .regex(/^(?:[\w-]|%[a-f\d]{2})+$/i),
  title: rendered,
  excerpt: rendered.nullish().catch(null),
  content: rendered.extend({ protected: z.literal(false) }),
  date: z.string(),
  modified: z.string().optional(),
  _embedded: z
    .object({
      author: z.array(z.object({ name: z.string() })).catch([]),
      "wp:term": z.array(z.array(term)).catch([]),
      "wp:featuredmedia": z.array(media).catch([]),
    })
    .nullish()
    .catch(null),
  yoast_head_json: z
    .object({ robots: z.object({ index: z.string().optional() }).optional() })
    .nullish()
    .catch(null),
});

export function publicPost(value: unknown): WordPressPostDetail | null {
  const result = schema.safeParse(value);
  if (!result.success) return null;
  const row = result.data;
  const title = stripHtml(row.title.rendered),
    content = row.content.rendered.trim();
  if (
    !title ||
    !Number.isFinite(Date.parse(row.date)) ||
    row.slug === "hello-world" ||
    /^(?:hello world!?|sample post|dummy(?: post)?|placeholder|lorem ipsum|untitled|auto draft|test(?: post)?)$/i.test(
      title,
    )
  )
    return null;
  if (
    !stripHtml(
      content.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ""),
    ) &&
    !/<(?:img|video|audio)\b/i.test(content)
  )
    return null;
  const embedded = row._embedded;
  const terms = (taxonomy: string) => ({
    nodes: (embedded?.["wp:term"].flat() ?? [])
      .filter((t) => t.taxonomy === taxonomy && t.slug !== "uncategorized")
      .map((t) => ({ name: stripHtml(t.name), slug: t.slug })),
  });
  const image = embedded?.["wp:featuredmedia"][0];
  return {
    title,
    slug: row.slug,
    content,
    excerpt: row.excerpt?.rendered ?? null,
    date: row.date,
    modified:
      row.modified && Number.isFinite(Date.parse(row.modified))
        ? row.modified
        : row.date,
    author: { node: embedded?.author[0] ?? null },
    tags: terms("post_tag"),
    categories: terms("category"),
    featuredImage: image
      ? {
          node: {
            sourceUrl: image.source_url,
            altText: image.alt_text ?? "",
            mediaDetails: image.media_details,
          },
        }
      : null,
    noIndex: row.yoast_head_json?.robots?.index === "noindex",
  };
}
