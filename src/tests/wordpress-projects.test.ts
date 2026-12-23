import { afterEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  getProjectGallery,
  getStorefrontProjects,
} from "@/lib/cms/wordpress-projects";

afterEach(() => vi.unstubAllGlobals());

it("renders only approved public projects and resolves ordered WordPress gallery images", async () => {
  const published = {
    id: 12,
    slug: "approved-project",
    status: "publish",
    title: { rendered: "Approved Project" },
    content: { protected: false },
    acf: {
      summary: "A completed installation",
      challenge: "Integrate room technology",
      approach: "Coordinate furniture and equipment",
      publication_approved: true,
      spaces: [{ value: "classroom" }],
      gallery: [22, 21],
    },
  };
  const image = (id: number) => ({
    id,
    source_url: `https://onespaceadmin.onepws.com/wp-content/uploads/${id}.png`,
  });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: URL) =>
      Response.json(
        url.pathname.endsWith("/media")
          ? [image(21), image(22)]
          : [
              published,
              { ...published, id: 13, slug: "draft-project", status: "draft" },
              {
                ...published,
                id: 14,
                slug: "unapproved-project",
                acf: { ...published.acf, publication_approved: false },
              },
              {
                ...published,
                id: 15,
                slug: "private-copy",
                content: { protected: true },
              },
            ],
      ),
    ),
  );

  const projects = await getStorefrontProjects();
  expect(projects.map(({ slug }) => slug)).toEqual(["approved-project"]);
  expect(projects[0].spaces).toContain("space-classroom");
  const gallery = await getProjectGallery(projects[0]);
  expect(gallery.map(({ image }) => image?.src)).toEqual([
    image(22).source_url,
    image(21).source_url,
  ]);
});
