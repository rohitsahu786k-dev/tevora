import { publicPost } from "./public-post";
import { readWordPress } from "@/lib/cms/read-wordpress";
import "server-only";

const endpoint =
  process.env.WORDPRESS_GRAPHQL_URL ??
  "https://onespaceadmin.onepws.com/graphql";
const origin = new URL(endpoint).origin;
export const wordpressOrigin = origin;

export function wordpressPageSlug(path: string) {
  const segments = path.split("/").filter(Boolean);
  if (segments[0] === "legal" && segments[1]) return segments[1];
  return segments.join("-") || "home";
}

export function wordpressMediaUrl(value?: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value, origin);
    return url.origin === origin &&
      url.pathname.startsWith("/wp-content/uploads/") &&
      !url.username &&
      !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export async function wordpressQuery<T>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const response = await readWordPress(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) {
    throw new Error(`WordPress GraphQL returned HTTP ${response.status}.`);
  }

  const result = (await response.json()) as {
    data?: T;
    errors?: { message: string }[];
  };
  if (result.errors?.length || !result.data) {
    throw new Error(
      `WordPress GraphQL: ${result.errors?.map(({ message }) => message).join("; ") ?? "missing data"}`,
    );
  }
  return result.data;
}

type FeaturedImage = {
  node: {
    sourceUrl: string;
    altText: string | null;
    mediaDetails?: { width: number | null; height: number | null } | null;
  } | null;
} | null;

export type WordPressPost = {
  noIndex?: boolean;
  slug: string;
  title: string;
  date: string;
  excerpt: string | null;
  featuredImage: FeaturedImage;
  categories: { nodes: { name: string; slug: string }[] };
};

export type WordPressPostDetail = WordPressPost & {
  content: string | null;
  modified: string;
  author: { node: { name: string } | null } | null;
  tags: { nodes: { name: string; slug: string }[] };
};

async function publishedPosts(page: number, slug?: string) {
  const url = new URL("/wp-json/wp/v2/posts", wordpressOrigin);
  url.search = new URLSearchParams({
    status: "publish",
    per_page: slug ? "1" : "50",
    page: String(page),
    orderby: "date",
    order: "desc",
    ...(slug ? { slug } : {}),
    _embed: "author,wp:featuredmedia,wp:term",
    _fields:
      "slug,status,title,date,modified,excerpt,content,yoast_head_json.robots,_links,_embedded",
  }).toString();
  const response = await readWordPress(url, {
    next: { revalidate: 60, tags: ["onespace-posts"] },
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) throw Error("WordPress posts unavailable");
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw Error("Invalid WordPress response");
  const pages = Number(response.headers.get("x-wp-totalpages") ?? 1);
  if (!Number.isSafeInteger(pages) || pages < 0 || pages > 500)
    throw Error("Invalid post count");
  return {
    pages,
    items: data.flatMap((value) => {
      const post = publicPost(value);
      return post ? [post] : [];
    }),
  };
}

export async function getWordPressPosts(limit?: number) {
  const posts: WordPressPost[] = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const result = await publishedPosts(page);
    pages = result.pages;
    for (const post of result.items) {
      const { title, slug, excerpt, date, categories, featuredImage, noIndex } =
        post;
      posts.push({
        title,
        slug,
        excerpt,
        date,
        categories,
        featuredImage,
        noIndex,
      });
      if (limit && posts.length >= limit) return posts;
    }
  }
  return posts;
}

export async function getWordPressPost(slug: string) {
  const { items } = await publishedPosts(1, slug);
  return (
    items.find(
      (item) =>
        item.slug === slug ||
        item.slug === encodeURIComponent(slug).toLowerCase(),
    ) ?? null
  );
}

export async function getWordPressPage(path: string) {
  const { pages } = await wordpressQuery<{
    pages: { nodes: { content: string | null }[] };
  }>(
    `query PageCopy($slug: String!) {
      pages(first: 1, where: { name: $slug }) {
        nodes { content }
      }
    }`,
    { slug: wordpressPageSlug(path) },
  );
  return pages.nodes[0] ?? null;
}
