import { NextResponse } from "next/server";
import { getCataloguePreview } from "@/lib/cms/wordpress-catalogue";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 150)
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  try {
    const preview = await getCataloguePreview(slug);
    return preview
      ? NextResponse.json(preview)
      : NextResponse.json({ error: "Product not found." }, { status: 404 });
  } catch {
    return NextResponse.json(
      { error: "Product details are temporarily unavailable." },
      { status: 503 },
    );
  }
}
