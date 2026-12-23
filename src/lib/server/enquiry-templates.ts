const site = "https://onespace.onepws.com";
const escapeHtml = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export function fieldsFor(data: object, prefix = ""): string[][] {
  return Object.entries(data).flatMap(([key, value]) => {
    if ((!prefix && key === "website") || value == null || value === "")
      return [];
    const name = key.replace(/([a-z])([A-Z])/g, "$1 $2");
    const label = prefix + name.charAt(0).toUpperCase() + name.slice(1);
    if (typeof value === "object") {
      if (Array.isArray(value) && value.every((v) => typeof v === "string"))
        return value.length ? [[label, value.join(", ")]] : [];
      return fieldsFor(value, label + " / ");
    }
    return [
      [
        label,
        typeof value === "boolean" ? (value ? "Yes" : "No") : String(value),
      ],
    ];
  });
}

export function brandedEmail(
  title: string,
  body: string,
  fields: string[][] = [],
  internal = false,
) {
  const url = internal
    ? "https://onespaceadmin.onepws.com/wp-admin/admin.php?page=onespace-enquiries"
    : site + "/products";
  const cta = internal ? "View enquiries" : "Explore products";
  const lines = fields.map(([k, v]) => k + ": " + v);
  const html = `<!doctype html><html lang="en"><body style="margin:0;background:#edf3f1;color:#16342d;font:16px/1.6 Arial,sans-serif">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:24px 10px">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:white;text-align:left;border-radius:16px;overflow:hidden">
  <tr><td style="background:#102f28;color:white;letter-spacing:3px;font-size:21px;padding:24px 7%;font-weight:bold"><span style="color:#56dbb5">&#10095;</span> ONESPACE</td></tr>
  <tr><td style="padding:32px 7%;overflow-wrap:anywhere"><h1 style="margin:0 0 16px;font-size:27px;line-height:1.2">${escapeHtml(title)}</h1>
  <div style="color:#425c56">${escapeHtml(body).replaceAll("\n", "<br>")}</div>
  ${fields.map(([label, value]) => `<div style="padding:13px 0;border-bottom:1px solid #dfece8;word-break:break-word"><strong style="font-size:13px;color:#267460">${escapeHtml(label)}</strong><br>${escapeHtml(value).replaceAll("\n", "<br>")}</div>`).join("")}
  <a style="display:inline-block;background:#175d4e;border-radius:7px;color:#fff;text-decoration:none;font-weight:bold;margin-top:26px;padding:13px 21px" href="${url}">${cta} &rarr;</a></td></tr>
  <tr><td style="background:#f6faf9;color:#456059;font-size:13px;padding:20px 7%">ONESPACE Technology Furniture<br><a href="${site}" style="color:#226b58">onespace.onepws.com</a></td></tr></table></td></tr></table></body></html>`;
  return {
    html,
    text: [
      title,
      body,
      ...lines,
      cta + " · " + url,
      "ONESPACE Technology Furniture",
    ].join("\n\n"),
  };
}

export function enquiryEmails(kind: string, fields: string[][]) {
  const followUp: Record<string, string> = {
    "partner application":
      "Our partnerships team will review your application and contact you about the next steps. This acknowledgement does not indicate approval.",
    "partnership enquiry":
      "Our partnerships team will review your interests and get in touch.",
    "resource access":
      "Our design support team will review your request and confirm which files we can share.",
    "quotation request":
      "Our team will review your selection and contact you about pricing and availability.",
    "project enquiry":
      "Our project team will review your brief and contact you to discuss the next steps.",
  };
  const request =
    kind === "resource access"
      ? "resource request"
      : kind === "website enquiry"
        ? "enquiry"
        : kind;
  const received = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
  return {
    team: {
      subject: "New " + request + " | ONESPACE",
      ...brandedEmail(
        "New " + request,
        received + " IST\nReply to this email to contact the sender.",
        fields,
        true,
      ),
    },
    customer: {
      subject: "Thank you for your " + request + " | ONESPACE",
      ...brandedEmail(
        "Thank you for reaching out.",
        "We’ve received your " +
          request +
          ". " +
          (followUp[kind] ??
            "Our team will review your message and get in touch.") +
          "\n\nIf you’d like to add more details, simply reply to this email.\n\nWarm regards,\nThe ONESPACE team",
      ),
    },
  };
}
