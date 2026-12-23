"use client";

import { SecondaryButton } from "@/components/ui/button";
import { accessoryKey } from "@/content/accessory-guides";
import Link from "@/components/navigation/page-link";
import { Bookmark } from "lucide-react";
import { useMemo, useSyncExternalStore } from "react";

const key = "onespace-catalogue-v1";
const event = "onespace:catalogue";
type Store = {
  recent: string[];
  saved: string[];
  basket: Record<string, number>;
};
let memory: string | undefined;
function snapshot() {
  if (memory !== undefined) return memory;
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}
function parse(raw: string): Store {
  const valid = (id: unknown): id is string =>
    typeof id === "string" &&
    /^(?:accessory:[a-z0-9-]+(?::[a-z0-9-]+)?|[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(
      id,
    );
  try {
    const { recent, saved, basket } = JSON.parse(raw || "{}");
    const lines = new Map<string, number>();
    for (const id of Array.isArray(saved) ? saved : [])
      if (valid(id)) lines.set(id, 1);
    for (const [id, q] of Object.entries(basket ?? {}))
      if (
        valid(id) &&
        typeof q === "number" &&
        Number.isInteger(q) &&
        q > 0 &&
        q <= 999
      )
        lines.set(id, q);
    return {
      recent: Array.isArray(recent) ? recent.filter(valid) : [],
      saved: [...lines.keys()],
      basket: Object.fromEntries(lines),
    };
  } catch {
    return { recent: [], saved: [], basket: {} };
  }
}
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(event, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(event, refresh);
  };
}
export function useSaved() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  return useMemo(() => parse(raw), [raw]);
}
export function changeStorage(update: (store: Store) => Store) {
  const raw = JSON.stringify(update(parse(snapshot())));
  try {
    localStorage.setItem(key, raw);
    memory = undefined;
  } catch {
    memory = raw;
  }
  window.dispatchEvent(new Event(event));
}
export function setQuantity(id: string, q: number) {
  changeStorage((store) => {
    if (q <= 0) delete store.basket[id];
    else store.basket[id] = Math.min(999, q);
    return { ...store, saved: Object.keys(store.basket) };
  });
}
export function SaveButton({
  slug,
  title,
  variant,
  inverse = false,
  accessory = false,
}: {
  slug: string;
  title: string;
  variant?: string;
  inverse?: boolean;
  accessory?: boolean;
}) {
  const id = accessory ? accessoryKey(slug, variant) : slug;
  const label = variant ? title + " - " + variant : title;
  const { saved } = useSaved();
  const active = saved.includes(id);
  if (!active && saved.length >= 200)
    return (
      <Link className="text-graphite bg-white p-2 text-sm" href="/saved">
        Review full list
      </Link>
    );
  return (
    <SecondaryButton
      inverse={inverse}
      className="aria-pressed:bg-accent-light aria-pressed:text-brand-700 min-h-10 gap-2 px-3 text-xs"
      type="button"
      aria-pressed={active}
      aria-label={active ? "Remove " + label + " from saved" : "Save " + label}
      onClick={() => setQuantity(id, active ? 0 : 1)}
    >
      <Bookmark
        aria-hidden
        className="size-4"
        fill={active ? "currentColor" : "none"}
      />
      {active ? "Saved" : "Save"}
    </SecondaryButton>
  );
}
export function SavedLink({ compact = false }: { compact?: boolean }) {
  const count = useSaved().saved.length;
  return (
    <Link
      href="/saved"
      aria-label={"Saved items, " + count}
      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-xs font-semibold hover:underline"
    >
      <Bookmark
        className="size-5"
        aria-hidden
        fill={count ? "currentColor" : "none"}
      />
      <span className={compact ? "hidden md:inline" : ""}>Saved</span>
      <span
        aria-live="polite"
        className="bg-accent grid h-5 min-w-5 place-items-center rounded-full px-1 text-white"
      >
        {count}
      </span>
    </Link>
  );
}
