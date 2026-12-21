import { getStorefrontProduct } from "@/lib/cms/wordpress-products";
import { notFound } from "next/navigation";
import { ProductExperiencePage } from "@/components/products/single/product-page";
export const metadata = {
  title: "HUDDLE Collaboration Table for Small Meeting Rooms",
  description:
    "Explore the ONESPACE HUDDLE meeting table with a shared display panel and rounded worktop. View the 3D model, plan your room and request a quote.",
  robots: { index: false, follow: false },
};

export default async function PreviewPage() {
  const product = await getStorefrontProduct("huddle");
  if (!product) notFound();
  return (
    <ProductExperiencePage product={product} family="Collaboration tables" />
  );
}
