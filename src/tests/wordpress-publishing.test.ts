import { afterEach, it, expect, vi } from "vitest";
import { publicPost } from "@/lib/cms/public-post";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { getWordPressPosts, getWordPressPost } from "@/lib/cms/wordpress";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/cms/page-settings", () => ({
  getPageSettings: async () => ({
    seoTitle: "Fallback",
    seoDescription: "Fallback description",
  }),
}));
afterEach(() => vi.unstubAllGlobals());
const article = {
  slug: "meeting-room",
  date: "2026-12-01T08:00:00",
  status: "publish",
  title: { rendered: "Design &amp; AV" },
  content: { protected: false, rendered: "<p>Room planning</p>" },
};
it("excludes drafts, protected posts, default samples and malformed records", () => {
  for (const overrides of [
    { status: "draft" },
    { status: "private" },
    { slug: "hello-world" },
    { date: "bad" },
    { title: { rendered: "Test Post" } },
    { content: { protected: true, rendered: "Secret" } },
    { content: { protected: false, rendered: "<p></p>" } },
    { title: null },
  ])
    expect(publicPost({ ...article, ...overrides })).toBeNull();
});
it("uses a single post feed for new articles with optional metadata missing", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json([null, article, { ...article, status: "draft" }]),
    ),
  );
  const posts = await getWordPressPosts();
  expect(posts).toHaveLength(1);
  expect(posts[0]).toMatchObject({
    title: "Design & AV",
    featuredImage: null,
    categories: { nodes: [] },
  });
  expect(await getWordPressPost(article.slug)).toMatchObject({
    slug: article.slug,
  });
  expect(await getWordPressPost("unknown")).toBeNull();
});
it("preserves published articles when optional media is malformed", () => {
  expect(
    publicPost({
      ...article,
      _embedded: { "wp:featuredmedia": [{ source_url: 7 }] },
    })?.title,
  ).toBe("Design & AV");
});
it("prioritises edited Yoast values and keeps admin URLs off the storefront", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json([
        {
          title: { rendered: "Partners" },
          yoast_head_json: {
            title: "AV partnerships - onespaceadmin.onepws.com",
            description: "Manufacturer partnerships",
            canonical: "https://onespaceadmin.onepws.com/partners/",
            og_title: "Partner network",
            robots: { index: "noindex", follow: "nofollow" },
            og_image: [{ url: 5 }],
          },
        },
      ]),
    ),
  );
  const meta = await createWordPressMetadata({ path: "/partners" });
  expect(meta.title).toEqual({ absolute: "AV partnerships" });
  expect(meta.description).toBe("Manufacturer partnerships");
  expect(meta.robots).toMatchObject({ index: false, follow: false });
  expect(meta.openGraph?.title).toBe("Partner network");
  expect(meta.alternates?.canonical).not.toContain("onespaceadmin");
});
it("uses page settings when Yoast is offline", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      throw Error("offline");
    }),
  );
  const meta = await createWordPressMetadata({ path: "/partners" });
  expect(meta.title).toBe("Fallback");
  expect(meta.description).toBe("Fallback description");
});
