"use server";

import { z } from "zod";
import { attachmentsTooLarge } from "@/lib/validation/attachments";
import { deliverSubmission, usesMailbox } from "@/lib/server/submission-mail";
import { projectEnquiryAdapters } from "@/lib/integrations/project-enquiry";
import { projectEnquirySchema } from "@/lib/validation/contact";

export type EnquiryActionResult =
  | { ok: true; reference: string }
  | { ok: false; message: string; errors?: Record<string, string[]> };

export async function submitProjectEnquiry(
  formData: FormData,
): Promise<EnquiryActionResult> {
  let payload: unknown;
  try {
    payload = JSON.parse(String(formData.get("payload") ?? ""));
  } catch {
    return {
      ok: false,
      message: "The submitted project data could not be read.",
    };
  }
  const result = projectEnquirySchema.safeParse(payload);
  if (!result.success)
    return {
      ok: false,
      message: "Review the highlighted fields.",
      errors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  const files = formData
    .getAll("files")
    .filter((item): item is File => item instanceof File && item.size > 0);
  if (files.length > 5)
    return { ok: false, message: "Attach no more than five files." };
  if (attachmentsTooLarge(files))
    return { ok: false, message: "Attachments must total 4 MB or less." };
  const accepted = new Set([
    "application/pdf",
    "image/png",
    "image/jpeg",
    "application/dwg",
    "application/dxf",
  ]);
  if (
    files.some(
      (file) =>
        !/\.(pdf|png|jpe?g|dwg|dxf)$/i.test(file.name) ||
        (file.type && !accepted.has(file.type)),
    )
  )
    return {
      ok: false,
      message: "One or more attachment types are not supported.",
    };
  if (
    process.env.PROJECT_ENQUIRY_DELIVERY_ENABLED !== "true" ||
    (!usesMailbox() && !projectEnquiryAdapters.configured)
  )
    return {
      ok: false,
      message:
        "Online project enquiries are temporarily unavailable. Please contact ONESPACE directly and we will help with your project.",
    };
  if (
    !(await projectEnquiryAdapters.spam.verify({
      honeypot: result.data.website,
    }))
  )
    return { ok: false, message: "The enquiry could not be submitted." };
  const context = {
    enquiryId: crypto.randomUUID(),
    submittedAt: new Date().toISOString(),
  };
  if (usesMailbox())
    return deliverSubmission(
      "project enquiry",
      context.enquiryId,
      result.data.workEmail,
      result.data,
      files,
    );
  try {
    await projectEnquiryAdapters.database.create(result.data, context);
    await Promise.all([
      projectEnquiryAdapters.crm.createEnquiry(result.data, context),
      projectEnquiryAdapters.email.sendProjectEnquiry(result.data, context),
      projectEnquiryAdapters.files.store(files, context),
      projectEnquiryAdapters.analytics.trackSubmitted(result.data, context),
    ]);
  } catch {
    return {
      ok: false,
      message:
        "The enquiry could not be delivered. Please try again when project support is available.",
    };
  }
  return { ok: true, reference: context.enquiryId };
}

const quickEnquirySchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  company: z.string().trim().max(180),
  phone: z.string().trim().max(50),
  interest: z.string().trim().min(1).max(200),
  product: z.string().trim().max(300),
  message: z.string().trim().min(1).max(5000),
  website: z.literal(""),
});

export async function submitQuickEnquiry(form: FormData) {
  const result = quickEnquirySchema.safeParse(Object.fromEntries(form));
  if (!result.success)
    return {
      ok: false as const,
      message: "Check your name, email and project details.",
    };
  if (process.env.PROJECT_ENQUIRY_DELIVERY_ENABLED !== "true")
    return {
      ok: false as const,
      message: "Please contact marketing@onepws.com.",
    };
  return deliverSubmission(
    "website enquiry",
    crypto.randomUUID(),
    result.data.email,
    result.data,
  );
}
