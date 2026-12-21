"use server";

import { z } from "zod";
import { quoteItems } from "@/lib/products/quote-items";
import { hasEmailConfig, sendEmail } from "@/lib/server/email";

const quoteSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254),
  company: z.string().trim().min(2).max(150),
  details: z.string().trim().max(2000),
  website: z.literal(""),
  items: z
    .array(
      z.object({
        slug: z.string().max(150),
        quantity: z.number().int().min(1).max(999),
      }),
    )
    .min(1)
    .max(200),
});

export async function requestCatalogueQuote(items: unknown, form: FormData) {
  const result = quoteSchema.safeParse({
    items,
    name: form.get("name"),
    email: form.get("email"),
    company: form.get("company"),
    details: form.get("details"),
    website: form.get("website"),
  });
  if (!result.success)
    return { error: "Check your contact details and basket quantities." };
  const recipient = process.env.INTERNAL_NOTIFICATION_EMAIL;
  if (
    !hasEmailConfig() ||
    !recipient ||
    process.env.PROJECT_ENQUIRY_DELIVERY_ENABLED !== "true"
  )
    return {
      error:
        "Online quote delivery is unavailable. Use the email option below to send your list.",
    };

  try {
    const products = await quoteItems();
    const { name, email, company, details, items } = result.data;
    const quantities = new Map<string, number>();
    for (const item of items)
      quantities.set(
        item.slug,
        (quantities.get(item.slug) ?? 0) + item.quantity,
      );
    if (
      [...quantities].some(
        ([slug, quantity]) => !products.has(slug) || quantity > 999,
      )
    )
      return {
        error:
          "Some basket items are unavailable or exceed the quantity limit. Review your basket and try again.",
      };
    const reference = crypto.randomUUID();
    await sendEmail({
      to: recipient,
      replyTo: email,
      subject: `ONESPACE catalogue quotation ${reference}`,
      text: [
        `Reference: ${reference}`,
        `Name: ${name}`,
        `Work email: ${email}`,
        `Company: ${company}`,
        "",
        ...[...quantities].map(
          ([slug, quantity]) =>
            `${quantity} × ${products.get(slug)?.title} (${slug})`,
        ),
        "",
        details,
      ].join("\n"),
    });
    return { reference };
  } catch {
    return {
      error:
        "We couldn’t send the request. Your basket is still available. Please try again.",
    };
  }
}
