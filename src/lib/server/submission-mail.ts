import { after } from "next/server";
import { recordEnquiry, updateDelivery } from "./enquiry-store";
import { fieldsFor, enquiryEmails } from "./enquiry-templates";
const recent = new Map<string, number>();

export function usesMailbox() {
  return (
    process.env.FORM_DELIVERY_MODE === "email" &&
    Boolean(
      process.env.SMTP_USER &&
      process.env.SMTP_PASSWORD &&
      process.env.INTERNAL_NOTIFICATION_EMAIL,
    )
  );
}

// A short per-instance cooldown for repeat submissions before contacting WordPress.
export async function deliverSubmission(
  subject: string,
  reference: string,
  replyTo: string,
  data: object,
  files: File[] = [],
) {
  const to = process.env.INTERNAL_NOTIFICATION_EMAIL;
  if (!usesMailbox() || !to)
    return { ok: false as const, message: "Email delivery is unavailable." };
  const key = subject + replyTo.toLowerCase();
  const now = Date.now();
  for (const [id, expiry] of recent) if (expiry <= now) recent.delete(id);
  if (recent.has(key))
    return {
      ok: false as const,
      message: "Please wait before submitting another request.",
    };
  recent.set(key, now + 60000);
  try {
    const { sendEmail } = await import("@/lib/server/email");
    const attachments = await Promise.all(
      files.map(async (file) => ({
        filename: file.name.replace(/[\r\n\\/]/g, "_"),
        content: Buffer.from(await file.arrayBuffer()),
        contentType: file.type || "application/octet-stream",
      })),
    );

    const fields = fieldsFor(data);
    if (files.length)
      fields.push([
        "Attachments",
        attachments.map((a) => a.filename).join(", "),
      ]);
    const { team, customer } = enquiryEmails(subject, fields);
    const id = await recordEnquiry(subject, replyTo, fields);
    if (!id)
      return {
        ok: false as const,
        message: "Please wait before submitting another request.",
      };
    // A saved request remains valid even if a notification fails.
    const delivery = Promise.allSettled([
      sendEmail({ to, replyTo, ...team, attachments }),
      sendEmail({ to: replyTo, replyTo: to, ...customer }),
    ]).then(async (results) => {
      const [teamSent, customerSent] = results.map(
        (r) => r.status === "fulfilled",
      );
      if (!teamSent || !customerSent)
        console.error("Enquiry delivery failed", {
          id,
          teamSent,
          customerSent,
        });
      await updateDelivery(id, teamSent, customerSent).catch(() =>
        console.error("Unable to update delivery status", id),
      );
    });
    // Next keeps the function alive while SMTP and the admin status update finish.
    after(delivery);
    return { ok: true as const, reference };
  } catch {
    recent.delete(key);
    return {
      ok: false as const,
      message:
        "We could not save your request. Please retry or contact marketing@onepws.com.",
    };
  }
}
