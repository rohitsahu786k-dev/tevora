import { z } from "zod";

// WordPress exposes only approved unit prices through this public field.
export const publicPrice = z
  .object({
    estimate: z.boolean().optional(),
    amount: z.number().positive().finite(),
    currency: z.string().regex(/^[A-Z]{3}$/),
  })
  .nullish()
  .catch(null);

const pricedRow = z.object({
  slug: z.string(),
  status: z.literal("publish"),
  content: z.object({ protected: z.literal(false) }).optional(),
  catalogue_pricing: publicPrice,
});

export function publishedPrices(rows: unknown[]) {
  const prices = new Map<string, NonNullable<z.infer<typeof publicPrice>>>();
  for (const row of rows) {
    const result = pricedRow.safeParse(row);
    if (result.success && result.data.catalogue_pricing)
      prices.set(result.data.slug, result.data.catalogue_pricing);
  }
  return prices;
}
