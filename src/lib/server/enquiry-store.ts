import "server-only";
import { headers } from "next/headers";
import { createHmac } from "node:crypto";

async function post(payload: object) {
  const key = process.env.ONESPACE_ENQUIRY_KEY?.trim();
  if (!key) throw new Error("Missing enquiry key");
  return fetch(
    "https://onespaceadmin.onepws.com/wp-json/onespace/v1/enquiries",
    {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
      headers: { "Content-Type": "application/json", "X-Onespace-Key": key },
      body: JSON.stringify(payload),
    },
  );
}

export async function recordEnquiry(
  kind: string,
  email: string,
  fields: string[][],
) {
  const h = await headers();
  const ip = h.get("x-vercel-forwarded-for") || h.get("x-real-ip") || "unknown";
  const source = createHmac("sha256", process.env.ONESPACE_ENQUIRY_KEY!.trim())
    .update(ip)
    .digest("hex");
  const response = await post({ kind, email, fields, source });
  if (response.status === 429) return null;
  if (!response.ok) throw new Error("Enquiry storage unavailable");
  const { id } = await response.json();
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Missing enquiry");
  return id as number;
}

export async function updateDelivery(
  id: number,
  team: boolean,
  customer: boolean,
) {
  const response = await post({ id, team, customer });
  if (!response.ok || !(await response.json()).updated)
    throw new Error("Status not recorded");
}
