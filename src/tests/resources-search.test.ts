import { describe, expect, it } from "vitest";
import { products, resources } from "@/content";
import { searchContent } from "@/components/search/search-data";
import { LocalSearchProvider } from "@/lib/search/providers";
import { resourceAccessSchema } from "@/lib/validation/resource-access";

describe("resources and global search", () => {
  it("contains every requested resource category as placeholder-safe data", () => {
    expect(
      new Set(resources.map((resource) => resource.resourceType)).size,
    ).toBe(14);
    expect(resources.length).toBeGreaterThanOrEqual(products.length);
    const resourceProducts = new Set(
      resources.flatMap((resource) =>
        resource.product ? [resource.product] : [],
      ),
    );
    products.forEach((product) => {
      expect(resourceProducts.has(product.id)).toBe(true);
    });
    resources.forEach((resource) => {
      expect(resource.dataStatus).toBe("placeholder");
      expect(resource.file).toBeNull();
      expect(resource.fileSize).toBeNull();
      expect(resource.lastUpdated).toBeNull();
    });
  });

  it("searches products and company pages through the local provider", async () => {
    expect(
      searchContent("ARC").some((result) => result.category === "Products"),
    ).toBe(true);
    const provider = new LocalSearchProvider();
    const results = await provider.search({ query: "design support" });
    expect(results.some((result) => result.category === "Company Pages")).toBe(
      true,
    );
  });

  it("accepts resource requests with or without a valid phone number", () => {
    const result = resourceAccessSchema.parse({
      website: "",
      name: "Project User",
      company: "Example Practice",
      workEmail: "user@example.com",
      country: "India",
      role: "Architect",
      projectType: "Education",
    });
    expect(result.phone).toBeUndefined();
    const phone = resourceAccessSchema.shape.phone;
    expect(phone.parse("")).toBe("");
    expect(phone.parse(" +91 98765 43210 ")).toBe("+91 98765 43210");
    expect(phone.safeParse("123").success).toBe(false);
    expect(phone.safeParse("invalid").success).toBe(false);
  });
});
