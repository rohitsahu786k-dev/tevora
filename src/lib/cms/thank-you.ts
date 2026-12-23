const defaults = {
  badge: "Request received",
  heading: "Thank you.",
  message:
    "Our team will review your request and get in touch. To share more details, simply reply to your confirmation email.",
  primary: "Explore products",
  secondary: "Back to home",
  image: "",
  alt: "An envelope with a confirmation check mark",
};

export function confirmationContent(raw: unknown) {
  const values = { ...defaults };
  if (!raw || typeof raw !== "object") return values;
  for (const field of Object.keys(defaults) as (keyof typeof defaults)[]) {
    const value = (raw as Record<string, unknown>)[field];
    if (typeof value !== "string" || !value.trim()) continue;
    if (field === "image") {
      if (
        /^https:\/\/onespaceadmin\.onepws\.com\/wp-content\/uploads\/[\w.\/-]+\.(png|jpe?g|webp)$/i.test(
          value,
        ) &&
        !value.includes("..")
      )
        values.image = value;
    } else
      values[field] = value.trim().slice(0, field === "message" ? 600 : 120);
  }
  return values;
}

export async function getConfirmationContent() {
  try {
    const reply = await fetch(
      "https://onespaceadmin.onepws.com/wp-json/onespace/v1/thank-you",
      { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) },
    );
    if (reply.ok) return confirmationContent(await reply.json());
  } catch {
    // The receipt page must still render during CMS maintenance.
  }
  return defaults;
}
