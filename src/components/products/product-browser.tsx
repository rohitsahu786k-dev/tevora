"use client";
import {
  ButtonControl,
  SecondaryButton,
  PrimaryButton,
} from "@/components/ui/button";
import { ProductCard } from "./product-card";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { EmptyState } from "@/components/ui/system";
import {
  getProductFilterValues,
  type ProductFilterDefinition,
} from "@/lib/products/filtering";
import { routes } from "@/lib/routes";
import type { Product } from "@/types/content";
import { motionTokens } from "@/lib/motion/tokens";
import { OnespaceMotionProvider } from "@/components/motion/motion-provider";

export function ProductBrowser({
  products,
  definitions,
  familyName,
  spaceNames,
  searchPlaceholder,
}: {
  products: Product[];
  definitions: ProductFilterDefinition[];
  familyName: string;
  spaceNames: Record<string, string>;
  searchPlaceholder?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileFilters, setMobileFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const filterDialogRef = useRef<HTMLDivElement>(null);
  const selected = Object.fromEntries(
    definitions.map((definition) => [
      definition.field,
      searchParams.get(definition.field)?.split(",").filter(Boolean) ?? [],
    ]),
  ) as Record<string, string[]>;
  const activeCount = Object.values(selected).reduce(
    (count, values) => count + values.length,
    0,
  );
  useEffect(() => {
    if (!mobileFilters || !filterDialogRef.current) return;
    const panel = filterDialogRef.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.querySelector<HTMLElement>("button,input")?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileFilters(false);
      if (event.key !== "Tab") return;
      const items = [
        ...panel.querySelectorAll<HTMLElement>(
          "button:not([disabled]),input:not([disabled]),a[href]",
        ),
      ];
      const first = items[0],
        last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = previous;
    };
  }, [mobileFilters]);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visible = products.filter((product) => {
    const matchesSearch =
      !normalizedQuery ||
      [
        product.name,
        product.series,
        product.model,
        product.descriptor,
        product.overview,
      ].some((value) => value?.toLowerCase().includes(normalizedQuery));
    return (
      matchesSearch &&
      definitions.every((definition) => {
        const choices = selected[definition.field] ?? [];
        return (
          !choices.length ||
          choices.some((choice) =>
            getProductFilterValues(product, definition.field).includes(choice),
          )
        );
      })
    );
  });
  const update = (field: string, value: string) => {
    const next = new URLSearchParams(searchParams.toString());
    const values = new Set(next.get(field)?.split(",").filter(Boolean) ?? []);
    if (values.has(value)) values.delete(value);
    else values.add(value);
    if (values.size) next.set(field, [...values].join(","));
    else next.delete(field);
    router.push(
      `${pathname}${next.size ? `?${next.toString()}` : ""}` as never,
      {
        scroll: false,
      },
    );
  };
  const reset = () => router.push(pathname as never, { scroll: false });
  const filters = (
    <div className="space-y-8">
      {definitions.map((definition) => (
        <fieldset key={definition.id}>
          <legend className="type-spec-label mb-3">{definition.label}</legend>
          <div className="space-y-1">
            {definition.options.map((option) => {
              const checked =
                selected[definition.field]?.includes(option.value) ?? false;
              return (
                <label
                  key={option.value}
                  className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => update(definition.field, option.value)}
                    className="size-5 accent-[#2f7968]"
                  />
                  <span>{option.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
  return (
    <OnespaceMotionProvider>
      <div>
        {searchPlaceholder && (
          <label className="border-line bg-surface mb-6 flex min-h-14 items-center gap-3 border px-4">
            <Search aria-hidden className="text-ink-muted size-5 shrink-0" />
            <span className="sr-only">Search products</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={searchPlaceholder}
              className="text-graphite placeholder:text-ink-muted min-w-0 flex-1 bg-transparent py-3 outline-none"
            />
          </label>
        )}
        <div className="border-line bg-surface sticky top-20 z-20 mb-8 flex items-center justify-between border-y py-4 lg:static">
          <p className="type-body-sm text-ink-muted">
            <motion.strong
              key={visible.length}
              initial={{ opacity: 0.6, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-graphite inline-block"
            >
              {visible.length}
            </motion.strong>{" "}
            {visible.length === 1 ? "product series" : "product series"}
          </p>
          <div className="flex gap-3">
            {activeCount > 0 && (
              <ButtonControl
                type="button"
                onClick={reset}
                className="min-h-11 text-sm font-semibold underline underline-offset-4"
              >
                Reset filters
              </ButtonControl>
            )}
            {definitions.length > 0 && (
              <SecondaryButton
                type="button"
                onClick={() => setMobileFilters(true)}
              >
                <SlidersHorizontal aria-hidden className="size-4" />
                Filters {activeCount > 0 && `(${activeCount})`}
              </SecondaryButton>
            )}
          </div>
        </div>
        <div
          className={
            definitions.length ? "grid gap-10 lg:grid-cols-[15rem_1fr]" : "grid"
          }
        >
          {definitions.length > 0 && (
            <aside
              aria-label="Product filters"
              className="hidden self-start pr-3 lg:sticky lg:top-28 lg:block lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto"
            >
              {filters}
            </aside>
          )}
          <div>
            {visible.length ? (
              <motion.div
                layout
                className="border-line bg-line grid gap-px border md:grid-cols-2"
              >
                {visible.map((product) => {
                  const primarySpace = getProductFilterValues(
                    product,
                    "space",
                  )[0];

                  return (
                    <motion.div
                      key={product.slug}
                      layout
                      initial={{ opacity: 1, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: motionTokens.duration.component }}
                      className="min-w-0"
                    >
                      <ProductCard
                        entry={product}
                        familyName={familyName}
                        application={
                          primarySpace ? spaceNames[primarySpace] : undefined
                        }
                        href={routes.product(product.slug)}
                      />
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              <EmptyState
                title="No product series match these filters"
                description={
                  normalizedQuery
                    ? "Try a different search term or clear the active filters."
                    : "Remove one or more filters to see other series in this product family."
                }
                action={
                  <SecondaryButton
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      reset();
                    }}
                  >
                    Clear search and filters
                  </SecondaryButton>
                }
              />
            )}
          </div>
        </div>
        <AnimatePresence>
          {mobileFilters && definitions.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-brand-950/60 fixed inset-0 z-[100] lg:hidden"
              onMouseDown={(event) => {
                if (event.currentTarget === event.target)
                  setMobileFilters(false);
              }}
            >
              <motion.div
                ref={filterDialogRef}
                role="dialog"
                aria-modal="true"
                aria-label="Product filters"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{
                  duration: motionTokens.duration.component,
                  ease: motionTokens.easing.enter,
                }}
                className="bg-surface ml-auto h-full w-[min(26rem,92vw)] overflow-y-auto p-6"
              >
                <div className="mb-8 flex items-center justify-between">
                  <h2 className="type-h3">Filter products</h2>
                  <ButtonControl
                    type="button"
                    onClick={() => setMobileFilters(false)}
                    className="border-line grid size-11 place-items-center border"
                    aria-label="Close filters"
                  >
                    <X aria-hidden className="size-5" />
                  </ButtonControl>
                </div>
                {filters}
                <div className="bg-surface sticky bottom-0 mt-8 grid grid-cols-2 gap-2 py-4">
                  <SecondaryButton type="button" onClick={reset}>
                    Reset
                  </SecondaryButton>
                  <PrimaryButton
                    type="button"
                    onClick={() => setMobileFilters(false)}
                  >
                    Show {visible.length}
                  </PrimaryButton>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </OnespaceMotionProvider>
  );
}
