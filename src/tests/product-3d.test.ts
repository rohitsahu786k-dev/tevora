import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  getProductShowcase,
  productModelSets,
  showcaseModels,
  toViewerModel,
} from "@/content/product-3d";
import { products } from "@/content";

const publicPath = (url: string) => path.join(process.cwd(), "public", url);

describe("local 3D showcase models", () => {
  it("ships every model file and render it references", () => {
    for (const model of Object.values(showcaseModels)) {
      expect(existsSync(publicPath(model.src)), model.src).toBe(true);
      expect(existsSync(publicPath(model.poster)), model.poster).toBe(true);
      expect(existsSync(publicPath(model.studio)), model.studio).toBe(true);
      expect(model.views.map((view) => view.key)).toEqual([
        "hero",
        "front",
        "side",
        "left",
        "rear",
        "top",
      ]);
      for (const view of model.views)
        expect(existsSync(publicPath(view.src)), view.src).toBe(true);
    }
  });

  it("pairs each engineering card with its own render and hotspot", () => {
    for (const model of Object.values(showcaseModels)) {
      expect(new Set(model.details.map((item) => item.src)).size).toBe(3);
      for (const { hotspotId, src } of model.details) {
        expect(model.hotspots.some((spot) => spot.id === hotspotId)).toBe(true);
        expect(existsSync(publicPath(src)), src).toBe(true);
      }
    }
  });

  it("gives every hotspot a valid position, normal and copy", () => {
    const vector = /^-?\d+(\.\d+)?m? -?\d+(\.\d+)?m? -?\d+(\.\d+)?m?$/;
    for (const model of Object.values(showcaseModels)) {
      const ids = new Set<string>();
      for (const hotspot of model.hotspots) {
        expect(hotspot.position).toMatch(vector);
        expect(hotspot.normal).toMatch(vector);
        expect(hotspot.title.length).toBeGreaterThan(3);
        expect(hotspot.description.length).toBeGreaterThan(20);
        expect(ids.has(hotspot.id)).toBe(false);
        ids.add(hotspot.id);
      }
    }
  });

  it("only maps existing families, products and models", () => {
    const families = new Set(products.map((product) => product.family));
    const slugs = new Set(products.map((product) => product.slug));
    for (const [family, set] of Object.entries(productModelSets)) {
      expect(families.has(family), family).toBe(true);
      for (const id of set.models) expect(showcaseModels[id], id).toBeTruthy();
      for (const [slug, id] of Object.entries(set.defaults ?? {})) {
        expect(slugs.has(slug), slug).toBe(true);
        expect(set.models).toContain(id);
      }
    }
  });

  it("makes every supplied model available to every product", () => {
    expect(
      getProductShowcase(
        { slug: "studio", family: "technical-workstations" },
        "family",
      ),
    ).toBeNull();
    expect(
      getProductShowcase({ slug: "forum-d", family: "collaboration-tables" })
        ?.defaultId,
    ).toBe("center-hub");
    const arc = getProductShowcase({
      slug: "arc",
      family: "presentation-stations",
    });
    expect(arc?.models).toHaveLength(Object.keys(showcaseModels).length);
    expect(arc?.models.map((model) => model.id)).toEqual(
      Object.keys(showcaseModels),
    );
  });

  it("adapts a local model to the viewer shape", () => {
    const viewer = toViewerModel(showcaseModels["xlat-se"]!);
    expect(viewer.src).toBe("/models/web/xlat-se.glb");
    expect(viewer.hotspots).toHaveLength(5);
    expect(viewer.allowDownload).toBe(false);
  });
});
