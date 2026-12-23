"use server";

import { deliverSubmission } from "@/lib/server/submission-mail";
import { z } from "zod";
import { opportunities } from "@/content/partner-network";
import { hasEmailConfig } from "@/lib/server/email";

const categoryIds = opportunities.map(([id]) => id);
const enquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254),
  company: z.string().trim().min(2).max(150),
  location: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(40),
  categories: z.array(z.enum(categoryIds)).min(1).max(categoryIds.length),
  message: z.string().trim().max(1200),
  website: z.literal(""),
});

export async function sendPartnerEnquiry(form: FormData) {
  const result = enquirySchema.safeParse({
    name: form.get("name"),
    email: form.get("email"),
    company: form.get("company"),
    location: form.get("location"),
    phone: form.get("phone"),
    categories: form.getAll("categories"),
    message: form.get("message"),
    website: form.get("website"),
  });
  if (!result.success)
    return {
      error:
        "Check your contact details and select at least one partnership category.",
    };

  const { name, email, company, location, phone, categories, message } =
    result.data;
  const subject = "ONESPACE partnership enquiry";
  const selected = opportunities.filter(([id]) => categories.includes(id));
  const text = [
    `Name: ${name}`,
    `Work email: ${email}`,
    `Company: ${company}`,
    `Location: ${location}`,
    `Phone: ${phone || "Not provided"}`,
    `Partnership interests: ${selected.map(([, label]) => label).join(", ")}`,
    ...(message ? ["", message] : []),
  ].join("\n");

  const recipient = process.env.INTERNAL_NOTIFICATION_EMAIL;
  if (
    !recipient ||
    !hasEmailConfig() ||
    process.env.PARTNER_APPLICATION_DELIVERY_ENABLED !== "true"
  )
    return {
      emailDraft: `mailto:marketing@onepws.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`,
    };

  try {
    const saved = await deliverSubmission(
      "partnership enquiry",
      crypto.randomUUID(),
      email,
      {
        name,
        email,
        company,
        location,
        phone,
        interests: selected.map(([, label]) => label),
        message,
      },
    );
    if (!saved.ok) return { error: saved.message };
    return { sent: true };
  } catch {
    return {
      error:
        "We couldn’t send your enquiry. Please try again or contact our team.",
    };
  }
}
