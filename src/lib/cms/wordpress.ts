import {readWordPress} from "@/lib/cms/read-wordpress";
import "server-only";

const endpoint =
  process.env.WORDPRESS_GRAPHQL_URL ?? "https://onespaceadmin.onepws.com/graphql";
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

const postListFields =
  "slug title date excerpt featuredImage { node { sourceUrl altText mediaDetails { width height } } } categories { nodes { name slug } }";

export async function getWordPressPosts() {
  const posts: WordPressPost[] = [];
  let after: string | null = null;

  for (;;) {
    const data: {
      posts: {
        nodes: WordPressPost[];
        pageInfo: { hasNextPage: boolean; endCursor: string | null };
      };
    } = await wordpressQuery(
      `query Posts($after: String) {
        posts(first: 50, after: $after) {
          nodes { ${postListFields} }
          pageInfo { hasNextPage endCursor }
        }
      }`,
      { after },
    );
    posts.push(...data.posts.nodes);
    const { hasNextPage, endCursor } = data.posts.pageInfo;
    if (!hasNextPage) return posts;
    if (!endCursor || endCursor === after) {
      throw new Error("WordPress did not advance the post cursor.");
    }
    after = endCursor;
  }
}

export async function getWordPressPost(slug: string) {
  const { post } = await wordpressQuery<{
    post: WordPressPostDetail | null;
  }>(
    `query Post($slug: ID!) {
      post(id: $slug, idType: SLUG) {
        ${postListFields} content modified
        author { node { name } }
        tags { nodes { name slug } }
      }
    }`,
    { slug },
  );
  return post;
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
