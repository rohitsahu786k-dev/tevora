import { describe, expect, it } from "vitest";
import { publishedPrices } from "@/lib/cms/catalogue-pricing";
import { basketSubtotal, formatPrice, linePrice } from "@/lib/products/pricing";
import { buildProductStructuredData } from "@/components/seo/json-ld";
import { products } from "@/content";

const price = { amount: 123.45, currency: "INR" };
const row = {
  slug: "forum",
  status: "publish",
  acf: { data_status: "placeholder" },
  catalogue_pricing: price,
};

describe("WordPress product pricing", () => {
  it("reads public prices independently of editorial verification", () => {
    expect(publishedPrices([row]).get("forum")).toEqual(price);
    expect(formatPrice(price)).toContain("123.45");
    expect(
      buildProductStructuredData({ ...products[0]!, price }, "Test").offers,
    ).toMatchObject({ price: 123.45, priceCurrency: "INR" });
  });

  it("keeps estimates labelled through basket totals and excludes them from offers", () => {
    const estimate = { ...price, estimate: true };
    const item = publishedPrices([{ ...row, catalogue_pricing: estimate }]).get(
      "forum",
    )!;
    expect(formatPrice(item)).toContain("Estimated");
    expect(formatPrice(linePrice(item, 2))).toContain("Estimated");
    expect(
      formatPrice(
        basketSubtotal([
          { unitPrice: price, quantity: 1 },
          { unitPrice: item, quantity: 2 },
        ]),
      ),
    ).toContain("Estimated");
    expect(
      buildProductStructuredData({ ...products[0]!, price: item }, "Test")
        .offers,
    ).toBeUndefined();
  });

  it("excludes private, malformed and unpublished prices", () => {
    expect(
      publishedPrices([
        { ...row, content: { protected: true } },
        { ...row, status: "draft" },
        { ...row, catalogue_pricing: null, acf: { catalogue_price: 20 } },
        { ...row, catalogue_pricing: { ...price, amount: 0 } },
        { ...row, catalogue_pricing: { ...price, currency: "xx" } },
      ]).size,
    ).toBe(0);
    expect(formatPrice(null)).toBe("Price on request");
  });

  it("only totals baskets with complete, same-currency pricing", () => {
    const item = { unitPrice: price, quantity: 2 };
    expect(basketSubtotal([item])).toEqual(linePrice(price, 2));
    expect(basketSubtotal([item, { ...item, unitPrice: null }])).toBeNull();
    expect(
      basketSubtotal([
        item,
        { ...item, unitPrice: { ...price, currency: "USD" } },
      ]),
    ).toBeNull();
  });
});
