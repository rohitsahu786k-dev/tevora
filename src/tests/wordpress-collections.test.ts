import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getWordPressCollectionConfig } from "@/lib/cms/wordpress-collections";

const copy = { enabled: true, eyebrow: "", title: "", description: "" };
const config = {
  product: {
    ...copy,
    title: "Compare workstations",
    searchEnabled: false,
    searchPlaceholder: "",
    slugs: ["studio", "analyst"],
  },
  filters: { enabled: true, fields: [{ field: "space", label: "Room type" }] },
  faq: {
    ...copy,
    items: [{ question: "Can I customise it?", answer: "Ask our team." }],
  },
  accessories: { ...copy, enabled: false, slugs: [] },
  related: {
    enabled: true,
    eyebrow: "",
    title: "",
    familySlugs: ["display-stands"],
    limit: 1,
  },
  cta: {
    ...copy,
    primaryLabel: "Get advice",
    primaryHref: "/contact?source=collection",
    secondaryLabel: "",
    secondaryHref: "//example.com",
  },
};

afterEach(() => vi.unstubAllGlobals());

describe("WordPress collection settings", () => {
  it("reads published settings in editor order and validates CTA destinations", async () => {
    const fetch = vi.fn(async () =>
      Response.json({
        data: { onespaceCollectionSettings: JSON.stringify(config) },
      }),
    );
    vi.stubGlobal("fetch", fetch);

    await expect(
      getWordPressCollectionConfig("technical-workstations"),
    ).resolves.toEqual({
      ...config,
      cta: { ...config.cta, secondaryHref: "" },
    });
    expect(fetch).toHaveBeenCalledWith(
      "https://onespaceadmin.onepws.com/graphql",
      expect.objectContaining({
        method: "POST",
        body: expect.stringContaining('"slug":"technical-workstations"'),
      }),
    );
  });

  it("keeps storefront defaults when the GraphQL field or published settings are unavailable", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          Response.json({
            errors: [
              {
                message:
                  'Cannot query field "onespaceCollectionSettings" on type "RootQuery".',
              },
            ],
          }),
        )
        .mockResolvedValueOnce(
          Response.json({ data: { onespaceCollectionSettings: null } }),
        ),
    );

    await expect(
      getWordPressCollectionConfig("learning-furniture"),
    ).resolves.toBeNull();
    await expect(
      getWordPressCollectionConfig("display-stands"),
    ).resolves.toBeNull();
  });
});
