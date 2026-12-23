"use client";

import Link from "@/components/navigation/page-link";
import {
  Bookmark,
  Eye,
  GitCompare,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ProductCard } from "./product-card";
import { CatalogueDialog } from "./catalogue-dialog";
import { CatalogueQuickView } from "./catalogue-quick-view";
import {
  ButtonControl,
  SecondaryButton,
  PrimaryButton,
} from "@/components/ui/button";
import {
  catalogueFacets,
  catalogueOptions,
  catalogueSorts,
  facetKeys,
  matchesProduct,
  PAGE_SIZE,
  sortProducts,
  type CatalogueFilters,
  type CatalogueProduct,
  type CatalogueSort,
  type Facet,
} from "@/lib/products/catalogue";
import {
  createConfigurationShareUrl,
  createConfigurationState,
} from "@/lib/configuration/state";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

import { SaveButton, SavedLink, changeStorage, useSaved } from "./saved";
function configureLink(product: CatalogueProduct) {
  const state = createConfigurationState({
    id: `catalogue-${product.slug}`,
    updatedAt:
      product.date && !isNaN(Date.parse(product.date))
        ? new Date(product.date).toISOString()
        : "2000-01-01T00:00:00.000Z",
  });
  state.mode = "configure-product";
  state.configuration.productSlug = product.slug;
  const url = new URL(
    createConfigurationShareUrl(
      state,
      `https://example.invalid${routes.configure}`,
    ),
  );
  return `${url.pathname}${url.search}#workspace` as `/configure?${string}`;
}

export function CatalogueBrowser({
  products,
}: {
  products: CatalogueProduct[];
}) {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const [draft, setDraft] = useState({ original: q, value: q });
  const search = draft.original === q ? draft.value : q;
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const searchTimer = useRef<number | null>(null);
  const [showSaved, setShowSaved] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [panel, setPanel] = useState<"filters" | "compare" | null>(null);
  const [quick, setQuick] = useState<CatalogueProduct | null>(null);
  const [compare, setCompare] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const saved = useSaved();
  const options = useMemo(() => catalogueOptions(products), [products]);
  const navigationFacet = options.category.length ? "category" : "family";
  const filters = Object.fromEntries(
    facetKeys.map((key) => [
      key,
      params.getAll(`f.${key}`).filter((value) => options[key].includes(value)),
    ]),
  ) as CatalogueFilters;
  const priced = products.filter((product) => product.price);
  const currency = priced[0]?.price?.currency;
  const priceAvailable = Boolean(
    currency && priced.every((product) => product.price?.currency === currency),
  );
  const money = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency ?? "INR",
    }).format(amount);
  const requestedSort = params.get("sort") as CatalogueSort;
  const sort =
    catalogueSorts.includes(requestedSort) &&
    (!requestedSort.startsWith("price") || priceAvailable)
      ? requestedSort
      : "recommended";
  const min = priceAvailable ? parsePrice(params.get("min")) : null;
  const max = priceAvailable ? parsePrice(params.get("max")) : null;
  const priceMatches = (product: CatalogueProduct) =>
    (min === null && max === null) ||
    Boolean(
      product.price &&
      (min === null || product.price.amount >= min) &&
      (max === null || product.price.amount <= max),
    );
  const scope = products.filter(
    (product) =>
      (!showSaved || saved.saved.includes(product.slug)) &&
      priceMatches(product),
  );
  const filtered = sortProducts(
    scope.filter((product) => matchesProduct(product, q, filters)),
    sort,
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(
    pageCount,
    Math.max(1, Math.trunc(Number(params.get("page"))) || 1),
  );
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const hasFilters =
    facetKeys.some((key) => filters[key]?.length) ||
    min !== null ||
    max !== null;
  const suggestions =
    search.trim().length >= 2
      ? products
          .filter((product) => matchesProduct(product, search, {}))
          .slice(0, 5)
      : [];
  const recent = saved.recent
    .flatMap((slug) => products.find((product) => product.slug === slug) ?? [])
    .slice(0, 6);
  const comparison = compare.flatMap(
    (slug) => products.find((product) => product.slug === slug) ?? [],
  );

  useEffect(
    () => () => {
      if (searchTimer.current !== null)
        window.clearTimeout(searchTimer.current);
    },
    [],
  );

  function update(mutate: (next: URLSearchParams) => void, paginate = false) {
    const url = new URL(window.location.href);
    if (!paginate) url.searchParams.delete("page");
    mutate(url.searchParams);
    if (url.href !== window.location.href) {
      if (paginate) window.history.pushState(null, "", url);
      else window.history.replaceState(null, "", url);
    }
  }
  function setSearch(value: string) {
    if (searchTimer.current !== null) window.clearTimeout(searchTimer.current);
    update((next) => {
      if (value.trim()) next.set("q", value.trim().slice(0, 140));
      else next.delete("q");
    });
  }
  function toggleFilter(facet: Facet, value: string, exclusive = false) {
    update((next) => {
      const key = `f.${facet}`;
      const selected = next.getAll(key);
      next.delete(key);
      const values = exclusive
        ? value
          ? [value]
          : []
        : selected.includes(value)
          ? selected.filter((item) => item !== value)
          : [...selected, value];
      values.forEach((item) => next.append(key, item));
    });
  }
  function clearFilters() {
    update((next) => {
      facetKeys.forEach((facet) => next.delete(`f.${facet}`));
      next.delete("min");
      next.delete("max");
    });
  }
  function remember(product: CatalogueProduct) {
    changeStorage((store) => ({
      ...store,
      recent: [
        product.slug,
        ...store.recent.filter((slug) => slug !== product.slug),
      ].slice(0, 8),
    }));
  }
  const filterControls = (groupName: string) => (
    <>
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold">Filters</h3>
        {hasFilters && (
          <ButtonControl
            type="button"
            onClick={clearFilters}
            className="text-accent text-sm underline"
          >
            Clear all
          </ButtonControl>
        )}
      </div>
      {facetKeys
        .filter((key) => options[key].length && key !== navigationFacet)
        .map((key) => {
          const counts = new Map<string, number>();
          for (const product of scope) {
            if (matchesProduct(product, q, filters, key)) {
              for (const value of new Set(product.facets[key]))
                counts.set(value, (counts.get(value) ?? 0) + 1);
            }
          }
          return (
            <details
              key={key}
              name={groupName}
              open={key === navigationFacet || undefined}
              className="border-line mt-4 border-t pt-3"
            >
              <summary className="cursor-pointer text-sm font-semibold">
                {catalogueFacets[key]}
              </summary>
              <div className="mt-2 space-y-1">
                {options[key].map((value) => {
                  const count = counts.get(value) ?? 0;
                  const checked = filters[key]?.includes(value) ?? false;
                  return (
                    <label
                      key={value}
                      className="flex min-h-8 items-center gap-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!checked && !count}
                        onChange={() => toggleFilter(key, value)}
                        className="accent-accent size-4 shrink-0"
                      />
                      <span className="min-w-0 flex-1 wrap-break-word">
                        {value}
                      </span>
                      <span className="text-ink-muted text-xs">{count}</span>
                    </label>
                  );
                })}
              </div>
            </details>
          );
        })}
      {priceAvailable && (
        <form
          key={`${min}-${max}`}
          className="border-line mt-4 grid gap-2 border-t pt-3"
          onSubmit={(event) => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            update((next) => {
              for (const name of ["min", "max"]) {
                const value = parsePrice(String(fields.get(name) ?? ""));
                if (value !== null) next.set(name, String(value));
                else next.delete(name);
              }
            });
          }}
        >
          <p className="text-sm font-semibold">Price range ({currency})</p>
          <label className="text-xs">
            Minimum
            <input
              name="min"
              type="number"
              min="0"
              step="any"
              defaultValue={min ?? ""}
              className="border-line mt-1 w-full border p-2"
            />
          </label>
          <label className="text-xs">
            Maximum
            <input
              name="max"
              type="number"
              min="0"
              step="any"
              defaultValue={max ?? ""}
              className="border-line mt-1 w-full border p-2"
            />
          </label>
          <SecondaryButton type="submit" className="min-h-9">
            Apply price range
          </SecondaryButton>
        </form>
      )}
    </>
  );

  function productActions(product: CatalogueProduct, quickView = false) {
    const comparing = compare.includes(product.slug);
    return (
      <div className="flex flex-wrap gap-1.5">
        {!quickView && (
          <SecondaryButton
            className={actionClass}
            type="button"
            onClick={() => {
              remember(product);
              setQuick(product);
            }}
          >
            <Eye aria-hidden className="size-4" /> Quick view
          </SecondaryButton>
        )}
        <SaveButton slug={product.slug} title={product.title} />
        <SecondaryButton
          className={actionClass}
          type="button"
          aria-pressed={comparing}
          onClick={() => {
            if (compare.length === 4 && !comparing) {
              setNotice(
                "Compare up to four products. Remove one to add another.",
              );
              return;
            }
            setCompare(
              comparing
                ? compare.filter((slug) => slug !== product.slug)
                : [...compare, product.slug],
            );
          }}
        >
          <GitCompare aria-hidden className="size-4" /> Compare
        </SecondaryButton>
        {quickView && <SavedLink />}
        {product.configurable && (
          <PrimaryButton asChild className={actionClass}>
            <Link
              href={configureLink(product)}
              onClick={quickView ? () => remember(product) : undefined}
            >
              Configure
            </Link>
          </PrimaryButton>
        )}
        {quickView && (
          <SecondaryButton asChild className={actionClass}>
            <Link href={routes.product(product.slug)}>Product details</Link>
          </SecondaryButton>
        )}
      </div>
    );
  }

  return (
    <section
      id="catalogue"
      aria-label="Product catalogue"
      className="site-content scroll-mt-24 py-8 md:py-12"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <form
          role="search"
          className="relative flex min-w-56 flex-1 items-center gap-2 sm:max-w-2xl"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(search);
            setSuggestionsOpen(false);
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setSuggestionsOpen(false);
          }}
        >
          <Search
            aria-hidden
            className="text-accent absolute top-4 left-4 size-4"
          />
          <input
            type="search"
            value={search}
            aria-label="Search products"
            placeholder="Search products, series or categories"
            className="border-line bg-surface min-h-12 w-full rounded-lg border px-10 text-sm"
            onFocus={() => setSuggestionsOpen(true)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setSuggestionsOpen(false);
            }}
            onChange={(event) => {
              const value = event.target.value;
              setDraft({ original: q, value });
              setSuggestionsOpen(true);
              if (searchTimer.current !== null)
                window.clearTimeout(searchTimer.current);
              searchTimer.current = window.setTimeout(
                () => setSearch(value),
                250,
              );
            }}
          />
          {suggestionsOpen && suggestions.length > 0 && (
            <ul
              aria-label="Product suggestions"
              className="border-line bg-surface absolute inset-x-0 top-full z-20 mt-1 rounded-lg border p-1 shadow-lg"
            >
              {suggestions.map((product) => (
                <li key={product.slug}>
                  <Link
                    href={routes.product(product.slug)}
                    onClick={() => remember(product)}
                    className="hover:bg-surface-muted block rounded px-3 py-2 text-sm"
                  >
                    <strong>{product.title}</strong>{" "}
                    <span className="text-ink-muted">
                      {product.facets.family?.[0]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </form>
        <div className="flex flex-wrap gap-2">
          <SecondaryButton
            className={actionClass}
            type="button"
            aria-pressed={showSaved}
            onClick={() => {
              setShowSaved(!showSaved);
              update((next) => next.delete("page"));
            }}
          >
            <Bookmark aria-hidden className="size-4" /> Saved products (
            {
              products.filter((product) => saved.saved.includes(product.slug))
                .length
            }
            )
          </SecondaryButton>
          <SecondaryButton
            className={actionClass}
            type="button"
            onClick={() => setPanel("compare")}
            disabled={!comparison.length}
          >
            <GitCompare aria-hidden className="size-4" /> Compare (
            {comparison.length})
          </SecondaryButton>
        </div>
      </div>
      <p role="status" className="sr-only">
        {notice}
      </p>
      {!!options[navigationFacet].length && (
        <nav
          aria-label="Product categories"
          className="mt-5 flex gap-2 overflow-x-auto p-1 lg:flex-wrap"
        >
          <SecondaryButton
            className={familyClass}
            type="button"
            aria-pressed={!filters[navigationFacet]?.length}
            onClick={() => toggleFilter(navigationFacet, "", true)}
          >
            {navigationFacet === "category" ? "All categories" : "All families"}
          </SecondaryButton>
          {options[navigationFacet].map((value) => (
            <SecondaryButton
              className={familyClass}
              type="button"
              key={value}
              aria-pressed={filters[navigationFacet]?.includes(value) ?? false}
              onClick={() => toggleFilter(navigationFacet, value, true)}
            >
              {value}
            </SecondaryButton>
          ))}
        </nav>
      )}
      <div className="mt-7 grid items-start gap-7 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside
          aria-label="Product filters"
          className="border-line top-24 hidden max-h-[calc(100dvh_-_7rem)] overflow-y-auto rounded-lg border bg-white p-4 lg:sticky lg:block"
        >
          {filterControls("catalogue-desktop-filters")}
        </aside>
        <div className="min-w-0">
          <div className="border-line flex flex-wrap items-center justify-between gap-4 border-b pb-4">
            <p role="status" className="text-sm">
              <strong>{filtered.length}</strong>{" "}
              {filtered.length === 1 ? "product" : "products"}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <SecondaryButton
                className={cn(actionClass, "lg:hidden")}
                type="button"
                onClick={() => setPanel("filters")}
              >
                <SlidersHorizontal aria-hidden className="size-4" /> Filters
              </SecondaryButton>
              <label className="flex items-center gap-2 text-sm">
                Sort by
                <select
                  value={sort}
                  className="border-line bg-surface min-h-10 rounded border px-2"
                  onChange={(event) =>
                    update((next) => next.set("sort", event.target.value))
                  }
                >
                  <option value="recommended">Recommended</option>
                  <option value="newest">Newest</option>
                  <option value="az">A–Z</option>
                  <option value="za">Z–A</option>
                  {priceAvailable && (
                    <>
                      <option value="priceAsc">Price: low to high</option>
                      <option value="priceDesc">Price: high to low</option>
                    </>
                  )}
                </select>
              </label>
              <SecondaryButton
                className={actionClass}
                type="button"
                onClick={() => setView("grid")}
                aria-label="Grid view"
                aria-pressed={view === "grid"}
              >
                <LayoutGrid aria-hidden className="size-4" />
              </SecondaryButton>
              <SecondaryButton
                className={actionClass}
                type="button"
                onClick={() => setView("list")}
                aria-label="List view"
                aria-pressed={view === "list"}
              >
                <List aria-hidden className="size-4" />
              </SecondaryButton>
            </div>
          </div>
          {hasFilters && (
            <div
              className="mt-3 flex flex-wrap items-center gap-2"
              aria-label="Selected filters"
            >
              {facetKeys.flatMap((facet) =>
                (filters[facet] ?? []).map((value) => (
                  <SecondaryButton
                    className={actionClass}
                    key={`${facet}-${value}`}
                    type="button"
                    onClick={() => toggleFilter(facet, value)}
                    aria-label={`Remove ${catalogueFacets[facet]}: ${value}`}
                  >
                    {value}
                    <X aria-hidden className="size-3" />
                  </SecondaryButton>
                )),
              )}
              {(["min", "max"] as const).map((bound) => {
                const value = bound === "min" ? min : max;
                return value === null ? null : (
                  <SecondaryButton
                    className={actionClass}
                    key={bound}
                    type="button"
                    onClick={() => update((next) => next.delete(bound))}
                  >
                    {bound === "min" ? "From" : "Up to"} {money(value)}{" "}
                    <X aria-hidden className="size-3" />
                  </SecondaryButton>
                );
              })}
              <ButtonControl
                type="button"
                onClick={clearFilters}
                className="text-accent text-sm underline"
              >
                Clear all
              </ButtonControl>
            </div>
          )}
          {!visible.length ? (
            <div className="bg-surface border-line mt-5 rounded-xl border p-8">
              <h3 className="type-h4">No products found</h3>
              <p className="text-ink-muted my-3 text-sm">
                {showSaved
                  ? "Save products to find them here."
                  : "Try a different search or remove some filters."}
              </p>
              <SecondaryButton
                onClick={() => {
                  clearFilters();
                  setSearch("");
                  setDraft({ original: "", value: "" });
                  setShowSaved(false);
                }}
              >
                Show all products
              </SecondaryButton>
            </div>
          ) : (
            <ul
              className={cn(
                "border-line bg-line mt-5 grid gap-px border",
                view === "grid"
                  ? "sm:grid-cols-2 xl:grid-cols-3"
                  : "grid-cols-1",
              )}
            >
              {visible.map((product) => (
                <li
                  key={product.slug}
                  className="bg-surface min-w-0"
                  onClickCapture={(event) => {
                    if ((event.target as Element).closest("a"))
                      remember(product);
                  }}
                >
                  <ProductCard
                    entry={product}
                    href={routes.product(product.slug)}
                    image={product.image}
                    horizontal={view === "list"}
                    actions={productActions(product)}
                  />
                </li>
              ))}
            </ul>
          )}
          {pageCount > 1 && (
            <nav
              aria-label="Catalogue pagination"
              className="mt-8 flex flex-wrap items-center justify-between gap-2"
            >
              <span className="text-sm">
                Showing {(page - 1) * PAGE_SIZE + 1}–
                {Math.min(page * PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length}
              </span>
              <div className="flex items-center gap-2">
                {[
                  ["Previous", page - 1],
                  ["Next", page + 1],
                ].map(([label, index]) => (
                  <SecondaryButton
                    className={actionClass}
                    key={label}
                    type="button"
                    disabled={Number(index) < 1 || Number(index) > pageCount}
                    onClick={() => {
                      update((next) => next.set("page", String(index)), true);
                      document
                        .getElementById("catalogue")
                        ?.scrollIntoView({ block: "start" });
                    }}
                  >
                    {label}
                  </SecondaryButton>
                ))}
              </div>
            </nav>
          )}
        </div>
      </div>
      {!!recent.length && (
        <div className="border-line mt-10 border-t pt-6">
          <h3 className="type-h4">Recently viewed</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {recent.map((product) => (
              <li key={product.slug}>
                <SecondaryButton asChild className={actionClass}>
                  <Link
                    href={routes.product(product.slug)}
                    onClick={() => remember(product)}
                  >
                    {product.title}
                  </Link>
                </SecondaryButton>
              </li>
            ))}
          </ul>
        </div>
      )}
      {panel === "filters" && (
        <CatalogueDialog
          title="Filter products"
          drawer
          onClose={() => setPanel(null)}
        >
          {filterControls("catalogue-mobile-filters")}
          <PrimaryButton className="mt-5 w-full" onClick={() => setPanel(null)}>
            Show {filtered.length} products
          </PrimaryButton>
        </CatalogueDialog>
      )}
      {panel === "compare" && (
        <CatalogueDialog
          title="Compare products"
          onClose={() => setPanel(null)}
        >
          {comparison.length ? (
            <div
              tabIndex={0}
              role="region"
              aria-label="Scrollable product comparison"
              className="overflow-x-auto"
            >
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Product feature comparison
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="p-3">
                      Attribute
                    </th>
                    {comparison.map((product) => (
                      <th
                        key={product.slug}
                        scope="col"
                        className="min-w-36 p-3 align-top"
                      >
                        <Link
                          href={routes.product(product.slug)}
                          onClick={() => remember(product)}
                          className="text-accent underline"
                        >
                          {product.title}
                        </Link>
                        <ButtonControl
                          className="mt-2 block text-xs underline"
                          type="button"
                          onClick={() =>
                            setCompare(
                              compare.filter((slug) => slug !== product.slug),
                            )
                          }
                        >
                          Remove {product.title}
                        </ButtonControl>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-line border-t">
                    <th scope="row" className="p-3">
                      Overview
                    </th>
                    {comparison.map((product) => (
                      <td key={product.slug} className="p-3 align-top">
                        {product.summary || "—"}
                      </td>
                    ))}
                  </tr>
                  {facetKeys
                    .filter((key) =>
                      comparison.some((product) => product.facets[key]?.length),
                    )
                    .map((key) => (
                      <tr key={key} className="border-line border-t">
                        <th scope="row" className="p-3 align-top">
                          {catalogueFacets[key]}
                        </th>
                        {comparison.map((product) => (
                          <td key={product.slug} className="p-3 align-top">
                            {product.facets[key]?.join(", ") || "—"}
                          </td>
                        ))}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>Select products to compare.</p>
          )}
        </CatalogueDialog>
      )}
      {quick && (
        <CatalogueDialog title={quick.title} onClose={() => setQuick(null)}>
          <CatalogueQuickView
            key={quick.slug}
            product={quick}
            actions={productActions(quick, true)}
          />
        </CatalogueDialog>
      )}
    </section>
  );
}

const familyClass =
  "border-line aria-pressed:bg-brand-900 aria-pressed:text-white shrink-0 px-4 min-h-11 font-medium";
const actionClass =
  "min-h-10 gap-1.5 px-2.5 py-1 text-xs aria-pressed:border-accent aria-pressed:bg-accent-light";

function parsePrice(value: string | null) {
  if (!value?.trim()) return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}
