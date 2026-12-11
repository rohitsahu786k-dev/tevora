import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function authorised(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const provided = header.startsWith("Bearer ") ? header.slice(7) : "";
  const a = Buffer.from(provided);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * WordPress calls this after a product is saved (see
 * wordpress/onespace-product-experience). Authenticated with a shared secret
 * that only exists on the server and in wp-config.php.
 */
export async function POST(request: Request) {
  if (!process.env.REVALIDATE_SECRET)
    return NextResponse.json({ ok: false, error: "disabled" }, { status: 503 });
  if (!authorised(request))
    return NextResponse.json({ ok: false }, { status: 401 });

  const body = (await request.json().catch(() => null)) as {
    slug?: unknown;
  } | null;
  const slug =
    typeof body?.slug === "string" &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(body.slug)
      ? body.slug
      : null;

  revalidateTag("onespace-products", "max");
  if (slug) revalidatePath(`/product/${slug}`);
  revalidatePath("/products", "layout");
  return NextResponse.json({ ok: true, slug });
}
