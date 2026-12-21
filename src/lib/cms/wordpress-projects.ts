import {readWordPress} from "@/lib/cms/read-wordpress";
import "server-only";
import { cache } from "react";
import { z } from "zod";
import { publishedProjects, accessories, spaces, sectors } from "@/content";
import { wordpressOrigin, wordpressMediaUrl } from "@/lib/cms/wordpress";
import type { Project, Media } from "@/types/content";

const slugs = z.array(z.object({ value: z.string() })).nullish();
const attachment = z.object({
  id: z.number(),
  source_url: z.string(),
  alt_text: z.string().optional(),
});
const record = z.object({
  id: z.number(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.object({ rendered: z.string().min(1) }),
  status: z.literal("publish"),
  content: z.object({ protected: z.literal(false) }),
  _embedded: z
    .object({ "wp:featuredmedia": z.array(attachment).optional() })
    .optional(),
  yoast_head_json: z
    .object({ robots: z.object({ index: z.string().optional() }).optional() })
    .nullish(),
  acf: z.object({
    publication_approved: z.literal(true),
    summary: z.string().trim().min(1),
    challenge: z.string().trim().min(1),
    approach: z.string().trim().min(1),
    client: z.string().nullish(),
    location: z.string().nullish(),
    project_type: z.string().nullish(),
    sector: z.string().nullish(),
    spaces: slugs,
    products_used: slugs,
    accessories_used: slugs,
    technology_requirements: slugs,
    outcomes: slugs,
    completion_date: z.string().nullish(),
    gallery: z.array(z.number().int().positive()).nullish(),
  }),
});

export type StorefrontProject = Project & {
  wordpress?: true;
  galleryIds?: number[];
};

async function request(path: string, query: Record<string, string>) {
  const response = await readWordPress(
    new URL(`${path}?${new URLSearchParams(query)}`, wordpressOrigin),
    {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    },
  );
  if (!response.ok)
    throw new Error(`WordPress projects HTTP ${response.status}`);
  return response;
}

function image(row: z.infer<typeof attachment>): Media[] {
  const src = wordpressMediaUrl(row.source_url);
  return src
    ? [
        {
          type: "image",
          image: { src, alt: row.alt_text ?? "", width: null, height: null },
        },
      ]
    : [];
}

function values(rows: z.infer<typeof slugs>) {
  return rows?.map(({ value }) => value.trim()).filter(Boolean) ?? [];
}

export const getStorefrontProjects = cache(
  async (): Promise<StorefrontProject[]> => {
    const entries = new Map<string, StorefrontProject>(
      publishedProjects.map((project) => [project.slug, project]),
    );
    try {
      for (let page = 1, total = 1; page <= total; page++) {
        const response = await request("/wp-json/wp/v2/onespace_project", {
          status: "publish",
          per_page: "100",
          page: String(page),
          _embed: "wp:featuredmedia",
          _fields:
            "id,slug,status,title,content.protected,acf,yoast_head_json,_links,_embedded",
        });
        for (const raw of z.array(z.unknown()).parse(await response.json())) {
          const parsed = record.safeParse(raw);
          if (!parsed.success) continue;
          const { slug, title, acf, _embedded, yoast_head_json } = parsed.data;
          const name = title.rendered.replace(/<[^>]*>/g, "").trim();
          if (!name) continue;
          entries.set(slug, {
            id: `project-${slug}`,
            slug,
            title: name,
            projectName: name,
            clientDisplayName: acf.client || null,
            location: acf.location || null,
            projectType: acf.project_type || null,
            sector:
              sectors.find((sector) => sector.slug === acf.sector)?.id ?? null,
            spaces: spaces
              .filter((space) => values(acf.spaces).includes(space.slug))
              .map(({ id }) => id),
            challenge: acf.challenge,
            approach: acf.approach,
            summary: acf.summary,
            technologyRequirements: values(acf.technology_requirements),
            productsUsed: values(acf.products_used).map(
              (slug) => `product-${slug}`,
            ),
            accessoriesUsed: accessories
              .filter((item) =>
                values(acf.accessories_used).includes(item.slug),
              )
              .map(({ id }) => id),
            outcomes: values(acf.outcomes),
            gallery: (_embedded?.["wp:featuredmedia"] ?? []).flatMap(image),
            galleryIds: acf.gallery ?? [],
            testimonial: null,
            completionDate: acf.completion_date || null,
            seo: {
              title: name,
              description: acf.summary,
              noIndex: yoast_head_json?.robots?.index === "noindex",
            },
            dataStatus: "verified",
            wordpress: true,
          });
        }
        total = Number(response.headers.get("x-wp-totalpages") ?? 1);
      }
    } catch (error) {
      console.error("Unable to read WordPress projects", error);
    }
    return [...entries.values()];
  },
);

export async function getProjectGallery(project: StorefrontProject) {
  const ids = [...new Set(project.galleryIds ?? [])];
  if (!ids.length) return project.gallery;
  try {
    const chunks = Array.from(
      { length: Math.ceil(ids.length / 100) },
      (_, index) => ids.slice(index * 100, (index + 1) * 100),
    );
    const records = (
      await Promise.all(
        chunks.map(async (chunk) => {
          const response = await request("/wp-json/wp/v2/media", {
            include: chunk.join(","),
            per_page: "100",
            _fields: "id,source_url,alt_text",
          });
          return z.array(attachment).parse(await response.json());
        }),
      )
    ).flat();
    const media = new Map(records.map((entry) => [entry.id, entry]));
    const gallery = ids.flatMap((id) => {
      const entry = media.get(id);
      return entry ? image(entry) : [];
    });
    return gallery.length ? gallery : project.gallery;
  } catch (error) {
    console.error("Unable to read WordPress project gallery", error);
    return project.gallery;
  }
}
