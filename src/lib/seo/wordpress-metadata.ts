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

type YoastHead = {
  title?: string;
  description?: string;
  canonical?: string;
  robots?: { index?: string; follow?: string };
  og_title?: string;
  og_description?: string;
  og_image?: { url?: string; width?: number; height?: number; alt?: string }[];
  twitter_card?: string;
  twitter_title?: string;
  twitter_description?: string;
  twitter_image?: string;
};

function safeCanonical(value?: string) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (
      ["https:", "http:"].includes(url.protocol) &&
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
    title: settings.seoTitle ?? defaults.title,
    description: settings.seoDescription ?? defaults.description,
    keywords: settings.keywords ?? defaults.keywords,
  };
  const fallback = createPageMetadata(input);
  const type = entry?.type ?? "pages";
  const url = new URL(`/wp-json/wp/v2/${type}`, wordpressOrigin);
  url.search = new URLSearchParams({
    slug: entry?.slug ?? wordpressPageSlug(input.path ?? "/"),
    per_page: "1",
    _fields: "link,yoast_head_json",
  }).toString();

  try {
    const response = await readWordPress(url, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return fallback;

    const [record] = (await response.json()) as {
      link?: string;
      yoast_head_json?: YoastHead;
    }[];
    const yoast = record?.yoast_head_json;
    if (!yoast) return fallback;

    const customTitle = yoast.title
      ?.replace(/\s+[-|\u2013]\s+onespace\.onepws\.com$/i, "")
      .trim();
    const productTemplate =
      entry?.type === "onespace_product" &&
      yoast.description?.endsWith(" series.") &&
      yoast.description.length < 70;
    const useCustom =
      !settings.seoTitle &&
      !productTemplate &&
      customTitle &&
      customTitle === yoast.title;
    const title = useCustom ? customTitle : input.title;
    const description =
      settings.seoDescription ||
      (!productTemplate && yoast.description) ||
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
          settings.seoTitle ||
          (yoast.og_title !== yoast.title && yoast.og_title) ||
          title,
        description:
          settings.seoDescription ||
          (!productTemplate && yoast.og_description) ||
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
          settings.seoTitle ||
          (yoast.twitter_title !== yoast.title && yoast.twitter_title) ||
          title,
        description:
          settings.seoDescription ||
          (!productTemplate && yoast.twitter_description) ||
          description,
        images:
          wordpressMediaUrl(yoast.twitter_image) ?? metadata.twitter?.images,
      },
    };
  } catch {
    return fallback;
  }
}
