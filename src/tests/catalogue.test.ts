import { describe, expect, it } from "vitest";
import {
  catalogueOptions,
  matchesProduct,
  sortProducts,
  type CatalogueProduct,
} from "@/lib/products/catalogue";

const product = (
  title: string,
  fields: Partial<CatalogueProduct> = {},
): CatalogueProduct => ({
  title,
  slug: title.toLowerCase(),
  summary: "",
  date: "",
  image: null,
  facets: {},
  configurable: false,
  price: null,
  ...fields,
});

describe("product catalogue", () => {
  const first = product("Alpha", {
    summary: "Mobile display stand",
    facets: { colour: ["White", "Black"], space: ["Education"] },
  });
  const second = product("Bravo", {
    facets: { colour: ["Black"], space: ["Corporate"] },
  });

  it("matches all search words and combines multiple facet selections", () => {
    const filters = { colour: ["Grey", "Black"], space: ["Education"] };
    expect(matchesProduct(first, " DISPLAY  mobile ", filters)).toBe(true);
    expect(matchesProduct(second, "", filters)).toBe(false);
    expect(matchesProduct(second, "", filters, "space")).toBe(true);
    expect(matchesProduct(first, "display desk", filters)).toBe(false);
  });

  it("only derives options present in the records", () => {
    const options = catalogueOptions([first, second]);
    expect(options.colour).toEqual(["Black", "White"]);
    expect(options.material).toEqual([]);
  });

  it("sorts by publication date, name, and approved prices without mutating results", () => {
    const alpha = product("Alpha", {
      date: "2026-10-01",
      price: { amount: 200, currency: "INR" },
    });
    const bravo = product("Bravo", { date: "2026-11-01" });
    const charlie = product("Charlie", {
      price: { amount: 100, currency: "INR" },
    });
    const source = [alpha, bravo, charlie];
    expect(sortProducts(source, "newest")).toEqual([bravo, alpha, charlie]);
    expect(sortProducts(source, "za")).toEqual([charlie, bravo, alpha]);
    expect(sortProducts(source, "priceAsc")).toEqual([charlie, alpha, bravo]);
    expect(sortProducts(source, "priceDesc")).toEqual([alpha, charlie, bravo]);
    expect(sortProducts(source, "recommended")).toEqual([
      alpha,
      bravo,
      charlie,
    ]);
  });
});
