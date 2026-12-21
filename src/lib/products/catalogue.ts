export const catalogueFacets = {
  family: "Product family",
  category: "Product category",
  space: "Spaces",
  sector: "Sectors",
  feature: "Product features",
  material: "Materials",
  finish: "Finishes",
  colour: "Colours",
  displaySize: "Display size",
  display: "Display compatibility",
  mounting: "Mounting type",
  mobility: "Mobility",
  height: "Height adjustability",
  accessory: "Accessories",
} as const;
export type Facet = keyof typeof catalogueFacets;
export const facetKeys = Object.keys(catalogueFacets) as Facet[];
export type CatalogueProduct = {
  slug: string;
  title: string;
  summary: string;
  date: string;
  image: { src: string; alt: string } | null;
  facets: Partial<Record<Facet, string[]>>;
  configurable: boolean;
  price: { amount: number; currency: string } | null;
};

export const PAGE_SIZE = 12;
export const catalogueSorts = [
  "recommended",
  "newest",
  "az",
  "za",
  "priceAsc",
  "priceDesc",
] as const;
export type CatalogueSort = (typeof catalogueSorts)[number];
export type CatalogueFilters = Partial<Record<Facet, string[]>>;

export function matchesProduct(
  product: CatalogueProduct,
  query: string,
  filters: CatalogueFilters,
  skip?: Facet,
) {
  const searchable = [
    product.title,
    product.slug,
    product.summary,
    ...Object.values(product.facets).flat(),
  ]
    .join(" ")
    .toLocaleLowerCase();
  return (
    query
      .toLocaleLowerCase()
      .trim()
      .split(/\s+/)
      .every((word) => searchable.includes(word)) &&
    facetKeys.every(
      (key) =>
        key === skip ||
        !filters[key]?.length ||
        filters[key].some((value) => product.facets[key]?.includes(value)),
    )
  );
}

export function sortProducts(
  products: CatalogueProduct[],
  sort: CatalogueSort,
) {
  if (sort === "recommended") return products;
  return [...products].sort((a, b) => {
    if (sort === "newest")
      return (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0);
    if (sort === "az") return a.title.localeCompare(b.title);
    if (sort === "za") return b.title.localeCompare(a.title);
    if (!a.price || !b.price) return Number(!a.price) - Number(!b.price);
    return (a.price.amount - b.price.amount) * (sort === "priceAsc" ? 1 : -1);
  });
}

export function catalogueOptions(products: CatalogueProduct[]) {
  return Object.fromEntries(
    facetKeys.map((key) => [
      key,
      [
        ...new Set(products.flatMap((product) => product.facets[key] ?? [])),
      ].sort((a, b) => a.localeCompare(b)),
    ]),
  ) as Record<Facet, string[]>;
}
