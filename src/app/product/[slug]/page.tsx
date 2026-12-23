import { Suspense } from "react";
import ProductLoading from "./product-loading";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { productFamilies } from "@/content";
import {
  getStorefrontProduct,
  getStorefrontProducts,
} from "@/lib/cms/wordpress-products";
import { routes } from "@/lib/routes";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import {
  ProductExperiencePage,
  productImage,
} from "@/components/products/single/product-page";
export async function generateStaticParams() {
  return (await getStorefrontProducts()).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStorefrontProduct(
    slug === "huddle-table" ? "huddle" : slug,
  );
  const image = product && productImage(product);
  const family = productFamilies.find((f) => f.id === product?.productFamily);
  return product
    ? createWordPressMetadata(
        {
          title:
            family &&
            product.seo.title === product.name &&
            !product.name.includes(family.name)
              ? product.name + " - " + family.name
              : product.seo.title,
          description:
            product.seo.description.length < 55
              ? product.summary
              : product.seo.description,
          image: image ? { url: image.src, alt: image.alt } : undefined,
          path: routes.product(product.slug),
          noIndex: product.dataStatus !== "verified" || product.seo.noIndex,
        },
        { type: "onespace_product", slug: product.slug },
      )
    : {};
}
export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getStorefrontProduct(
    slug === "huddle-table" ? "huddle" : slug,
  );
  if (!product) notFound();
  const family = productFamilies.find(
    (item) => item.id === product.productFamily,
  );
  if (!family) notFound();
  return (
    <Suspense key={slug} fallback={<ProductLoading />}>
      <ProductExperiencePage product={product} family={family.name} />
    </Suspense>
  );
}
