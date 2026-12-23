import "server-only";
import { z } from "zod";
import { wordpressOrigin, wordpressMediaUrl } from "./wordpress";
import { readWordPress } from "./read-wordpress";

const text = z.string().trim().min(1);
const review = z.object({
  quote: text,
  credit: text,
  role: z.string().catch(""),
  rating: z.coerce.number().int().min(1).max(5).optional().catch(undefined),
  location: text.optional().catch(undefined),
  image: text.transform(wordpressMediaUrl).optional().catch(undefined),
  alt: z.string().optional().catch(undefined),
});

const highlights = z.object({
  benefits: z
    .array(z.object({ heading: text, body: text }))
    .max(6)
    .catch([]),
  quotes: z
    .array(review.nullable().catch(null))
    .catch([])
    .transform((rows) => rows.filter((row) => row !== null).slice(0, 12)),
});

export async function getHomeHighlights() {
  try {
    const response = await readWordPress(
      new URL("/wp-json/onespace/v1/highlights", wordpressOrigin),
      {
        next: { revalidate: 60, tags: ["onespace-highlights"] },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (response.ok) return highlights.parse(await response.json());
  } catch {
    console.warn("Homepage highlights unavailable");
  }
  return { benefits: [], quotes: [] };
}
