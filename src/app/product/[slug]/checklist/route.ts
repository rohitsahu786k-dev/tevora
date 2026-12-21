import { getStorefrontProduct } from "@/lib/cms/wordpress-products";
import copy from "@/components/products/single/product-copy.json";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const product = await getStorefrontProduct(slug);
  if (!product) return new Response(null, { status: 404 });
  const rows = [
    copy[slug as keyof typeof copy]?.question,
    "Room dimensions",
    "Equipment models and sizes",
    "Power and data locations",
    "Access and service clearances",
    "Quantity",
    "Requested delivery date",
  ].filter((v): v is string => !!v);
  return new Response(
    [
      "Planning item,Project details,Notes",
      ...rows.map((r) => '"' + r.replaceAll('"', '""') + '",,'),
    ].join("\r\n"),
    {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          'attachment; filename="' + slug + '-planning.csv"',
      },
    },
  );
}
