import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { expect, it } from "vitest";
import assets from "@/content/wordpress-assets.json";
import gallery from "@/content/product-render-gallery.json";

it("keeps a matching WordPress copy for each public asset", () => {
  const root = join(process.cwd(), "public");
  const files = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
  const urls: Record<string, string> = assets;
  const renders = new Set(
    Object.values(gallery)
      .flat()
      .map(({ src }) => src),
  );
  for (const file of files) {
    const path = "/" + relative(root, file).split(sep).join("/");
    const digest = createHash("sha256")
      .update(readFileSync(file))
      .digest("hex")
      .slice(0, 12);
    if (path.startsWith("/onespace-renders/")) {
      expect(path).toMatch(new RegExp("-" + digest.slice(0, 10) + "\\.webp$"));
      expect(
        renders.delete(
          "https://onespaceadmin.onepws.com/wp-content/uploads" + path,
        ),
        path,
      ).toBe(true);
      continue;
    }
    if (path.endsWith(".glb") && urls[path]?.includes("/onespace-renders/")) {
      expect(urls[path]).toBe(
        "https://onespaceadmin.onepws.com/wp-content/uploads/onespace-renders/onespace-" +
          path
            .split("/")
            .pop()!
            .replace(".glb", "-" + digest + ".glb"),
      );
      continue;
    }
    expect(urls[path], path).toContain(
      "https://onespaceadmin.onepws.com/wp-content/uploads/onespace-storefront/",
    );
    expect(urls[path], path).toContain(`-${digest}.`);
  }
  expect([...renders]).toEqual([]);
});
