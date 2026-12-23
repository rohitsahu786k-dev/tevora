import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  getStorefrontProduct,
  getStorefrontProductDetail,
  getStorefrontProducts,
} from "@/lib/cms/wordpress-products";

const image = {
  id: 14,
  source_url: "https://onespaceadmin.onepws.com/wp-content/uploads/test.png",
  alt_text: "Product side view",
};
const product = {
  slug: "editorial-product",
  status: "publish",
  title: { rendered: "Editorial Product" },
  featured_media: 14,
  _embedded: { "wp:featuredmedia": [image] },
  acf: {
    data_status: "verified",
    product_family: "presentation-stations",
    summary: "Approved product summary",
    introduction: "Updated editorial introduction",
    supported_spaces: [{ value: "classroom" }],
    gallery: [{ image: 14, title: "Side view" }],
    feature_stories: [
      {
        title: "Cable routing",
        description: "Approved copy",
        media: { image: 14 },
      },
    ],
  },
};

afterEach(() => vi.unstubAllGlobals());

describe("WordPress product publication", () => {
  it("loads public prices and descriptions for existing catalogue entries without verifying claims", async () => {
    const price = { amount: 250, currency: "USD" };
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json([
          {
            ...product,
            slug: "arc",
            catalogue_pricing: price,
            acf: {
              ...product.acf,
              data_status: "placeholder",
              technical_specifications: [
                {
                  name: "Size",
                  items: [{ label: "Width", value: "1 m", verified: true }],
                },
              ],
            },
          },
        ]),
      ),
    );
    expect(await getStorefrontProduct("arc")).toMatchObject({
      price,
      summary: product.acf.summary,
      dataStatus: "placeholder",
      technicalSpecifications: [{ name: "Size", items: [] }],
    });
  });

  it("adds verified products, ignores drafts, and keeps existing storefront fallbacks", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: URL) =>
        Response.json(
          url.pathname.endsWith("/media")
            ? [image]
            : [
                product,
                { ...product, slug: "editorial-draft", status: "draft" },
                {
                  ...product,
                  slug: "protected-product",
                  content: { protected: true },
                },
                {
                  ...product,
                  slug: "unverified-product",
                  acf: { ...product.acf, data_status: "placeholder" },
                },
              ],
        ),
      ),
    );
    const catalog = await getStorefrontProducts();
    expect(catalog.some(({ slug }) => slug === "arc")).toBe(true);
    expect(catalog.some(({ slug }) => slug === "editorial-draft")).toBe(false);
    expect(catalog.some(({ slug }) => slug === "protected-product")).toBe(
      false,
    );
    expect(catalog.some(({ slug }) => slug === "unverified-product")).toBe(
      false,
    );

    const selected = await getStorefrontProduct("editorial-product");
    expect(selected).toMatchObject({
      title: "Editorial Product",
      supportedSpaces: ["classroom"],
      heroMedia: { image: { src: image.source_url } },
    });
    const view = await getStorefrontProductDetail(selected!);
    expect(view.detail.introduction).toBe("Updated editorial introduction");
    expect(view.detail.featureStories[0]?.media).toBe(image.source_url);
    expect(view.gallery[0]).toMatchObject({
      label: "Side view",
      src: image.source_url,
    });
  });
});
