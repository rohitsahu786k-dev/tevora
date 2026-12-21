import { resourceSchema } from "@/lib/validation/content";
import { z } from "zod";

const text = z.string().trim().min(1).max(500);
const slugs = z.array(z.string().regex(/^[a-z0-9-]+$/)).max(40);
export const pageSettingsSchema = z.object({
  title: text.optional(),
  description: text.optional(),
  eyebrow: text.optional(),
  seoTitle: text.optional(),
  seoDescription: text.optional(),
  keywords: z.array(text).max(12).optional(),
  resources: z.array(resourceSchema).max(500).optional(),
  products: slugs.optional(),
  spaces: slugs.optional(),
  families: slugs.optional(),
  planning: z.tuple([text, text, text]).optional(),
  markers: z
    .record(
      z.string(),
      z.tuple([z.number().min(4).max(96), z.number().min(5).max(95)]),
    )
    .optional(),
});
export type PageSettings = z.infer<typeof pageSettingsSchema>;

export function parseStorefrontSettings(content: string) {
  const code = content.match(/<code[^>]*>([\s\S]*?)<\/code>/i)?.[1] ?? content;
  const raw: unknown = JSON.parse(
    code
      .replace(/&quot;|&#34;/g, '"')
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&"),
  );
  const pages = z.record(z.string(), z.unknown()).parse(raw);
  const settings = new Map<string, PageSettings>();
  for (const [path, fields] of Object.entries(pages)) {
    const parsed = pageSettingsSchema.safeParse(fields);
    if (parsed.success && path.startsWith("/")) settings.set(path, parsed.data);
  }
  return settings;
}
