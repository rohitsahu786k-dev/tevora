import {
  accessories,
  productFamilies,
  products,
  projects,
  resources,
  sectors,
  spaces,
} from "@/content";

const collections = {
  accessories,
  productFamilies,
  products,
  projects,
  resources,
  sectors,
  spaces,
};

export type CollectionName = keyof typeof collections;
export async function getAll<K extends CollectionName>(name: K) {
  return collections[name];
}
export async function getBySlug<K extends CollectionName>(
  name: K,
  slug: string,
) {
  return collections[name].find((entry) => entry.slug === slug) ?? null;
}
