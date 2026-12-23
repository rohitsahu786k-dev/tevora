import { z } from "zod";
import { stripHtml } from "@/lib/cms/post-format";
import { readWordPress } from "@/lib/cms/read-wordpress";
import "server-only";
import { getPageSettings } from "@/lib/cms/page-settings";
import { searchDefaults } from "./search-defaults";

import type { Metadata } from "next";
import {
  wordpressMediaUrl,
  wordpressOrigin,
  wordpressPageSlug,
} from "@/lib/cms/wordpress";
import { getCanonicalUrl } from "@/lib/navigation/content-navigation";
import { createPageMetadata, type PageMetadataInput } from "./metadata";

const optionalText = z
  .string()
  .trim()
  .min(1)
  .transform(stripHtml)
  .optional()
  .catch(undefined);
const headSchema = z.object({
  title: optionalText,
  description: optionalText,
  canonical: z.string().optional().catch(undefined),
  robots: z
    .object({ index: optionalText, follow: optionalText })
    .optional()
    .catch(undefined),
  og_title: optionalText,
  og_description: optionalText,
  og_image: z
    .array(
      z.object({
        url: z.string(),
        alt: optionalText,
        width: z.number().positive().optional(),
        height: z.number().positive().optional(),
      }),
    )
    .optional()
    .catch(undefined),
  twitter_title: optionalText,
  twitter_description: optionalText,
  twitter_card: optionalText,
  twitter_image: z.string().optional().catch(undefined),
});
function cleanTitle(value?: string) {
  const title = value
    ?.replace(/\s+[-|–—]\s+onespace(?:admin)?\.onepws\.com$/i, "")
    .trim();
  return title &&
    !/^(?:sample page|hello world!?|untitled|auto draft|dummy|placeholder)$/i.test(
      title,
    ) &&
    !/(?:localhost|onespaceadmin\.onepws\.com|%%[a-z_]+%%)/i.test(title)
    ? title
    : undefined;
}

function cleanDescription(value?: string) {
  if (
    !value ||
    /^(?:dummy|test|sample|placeholder)(?: description)?[.!]?$/i.test(value) ||
    /(?:localhost|onespaceadmin\.onepws\.com|%%[a-z_]+%%|^lorem ipsum\b)/i.test(
      value,
    )
  )
    return;
  return value;
}

function safeCanonical(value?: string) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      url.origin !== wordpressOrigin &&
      !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) &&
      !url.username &&
      !url.password
    )
      return url.href;
  } catch {
    return;
  }
}

export async function createWordPressMetadata(
  input: PageMetadataInput,
  entry?: {
    type: "posts" | "onespace_product" | "onespace_project";
    slug: string;
  },
): Promise<Metadata> {
  const defaults = searchDefaults(input);
  const settings = await getPageSettings(input.path ?? "/");
  input = {
    ...defaults,
    title: cleanTitle(settings.seoTitle) ?? defaults.title,
    description:
      cleanDescription(settings.seoDescription) ?? defaults.description,
    keywords: settings.keywords ?? defaults.keywords,
  };
  const fallback = createPageMetadata(input);
  const type = entry?.type ?? "pages";
  const url = new URL(`/wp-json/wp/v2/${type}`, wordpressOrigin);
  url.search = new URLSearchParams({
    slug: entry?.slug ?? wordpressPageSlug(input.path ?? "/"),
    per_page: "1",
    status: "publish",
    _fields: "link,title,yoast_head_json",
  }).toString();

  try {
    const response = await readWordPress(url, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return fallback;

    const [record] = (await response.json()) as {
      link?: string;
      title?: { rendered?: string };
      yoast_head_json?: unknown;
    }[];
    const head = headSchema.safeParse(record?.yoast_head_json);
    if (!head.success) return fallback;
    const yoast = head.data;
    const customTitle = cleanTitle(yoast.title);
    const productTemplate =
      entry?.type === "onespace_product" &&
      yoast.description?.endsWith(" series.") &&
      yoast.description.length < 70;
    const useCustom =
      customTitle &&
      (customTitle === yoast.title ||
        customTitle !== stripHtml(record.title?.rendered));
    const title = useCustom ? customTitle : input.title;
    const description =
      (!productTemplate && cleanDescription(yoast.description)) ||
      input.description;
    const image = yoast.og_image?.[0];
    const imageUrl = wordpressMediaUrl(image?.url);
    const canonical = safeCanonical(yoast.canonical);
    const backendPermalink = safeCanonical(record.link);
    const metadata = createPageMetadata({
      ...input,
      title,
      description,
      noIndex: input.noIndex || yoast.robots?.index === "noindex",
      image: imageUrl
        ? {
            url: imageUrl,
            alt: image?.alt ?? "",
            width: image?.width,
            height: image?.height,
          }
        : input.image,
    });

    const canonicalUrl =
      canonical && canonical !== backendPermalink
        ? canonical
        : getCanonicalUrl(input.path ?? "/");
    return {
      ...metadata,
      title: useCustom ? { absolute: customTitle } : metadata.title,
      alternates: { ...metadata.alternates, canonical: canonicalUrl },
      robots: {
        index: !input.noIndex && yoast.robots?.index !== "noindex",
        follow: !input.noIndex && yoast.robots?.follow !== "nofollow",
      },
      openGraph: {
        ...metadata.openGraph,
        title:
          (yoast.og_title !== yoast.title && cleanTitle(yoast.og_title)) ||
          title,
        description:
          (!productTemplate && cleanDescription(yoast.og_description)) ||
          description,
        url: canonicalUrl,
      },
      twitter: {
        ...metadata.twitter,
        card:
          yoast.twitter_card === "summary_large_image"
            ? "summary_large_image"
            : "summary",
        title:
          (yoast.twitter_title !== yoast.title &&
            cleanTitle(yoast.twitter_title)) ||
          title,
        description:
          (!productTemplate && cleanDescription(yoast.twitter_description)) ||
          description,
        images:
          wordpressMediaUrl(yoast.twitter_image) ?? metadata.twitter?.images,
      },
    };
  } catch {
    return fallback;
  }
}
