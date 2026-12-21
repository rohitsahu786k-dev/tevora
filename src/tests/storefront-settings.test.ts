import { describe, it, expect } from "vitest";
import { parseStorefrontSettings } from "@/lib/cms/storefront-settings";
import { searchDefaults } from "@/lib/seo/search-defaults";
import { createPageMetadata } from "@/lib/seo/metadata";
import { sectors, spaces } from "@/content";
import { sectorProductMarkers } from "@/content/sector-product-markers";
import { spaceProductMarkers } from "@/content/space-product-markers";
import { getRelatedProducts } from "@/lib/content/relationships";

describe("storefront page settings", () => {
  it("reads WordPress code blocks and isolates invalid page overrides", () => {
    const data = parseStorefrontSettings(
      '<pre><code>{"/":{"title":"AV &amp; furniture"},"/spaces":{"markers":{"move":[-1,20]}}}</code></pre>',
    );
    expect(data.get("/")?.title).toBe("AV & furniture");
    expect(data.has("/spaces")).toBe(false);
  });
  it("keeps indexing restrictions and a share image when adding search topics", () => {
    const meta = createPageMetadata(
      searchDefaults({
        path: "/spaces/classroom",
        title: "Classroom",
        noIndex: true,
      }),
    );
    expect(meta.title).toContain("Classroom");
    expect(meta.robots).toMatchObject({ index: false });
    expect(meta.openGraph?.images).toBeDefined();
  });
  it("matches every featured product to a marker across sectors and rooms", () => {
    for (const [entries, kind, markers] of [
      [spaces, "space", spaceProductMarkers],
      [sectors, "sector", sectorProductMarkers],
    ] as const) {
      for (const { slug } of entries) {
        const products = getRelatedProducts({ [kind]: slug }).slice(0, 6);
        expect(products).toHaveLength(6);
        for (const product of products)
          expect(markers[slug][product.slug]).toHaveLength(2);
      }
    }
  });
});
