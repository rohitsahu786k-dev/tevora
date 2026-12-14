"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Selected 3D model per product, shared by the hero and the 3D studio so a
 * variant picked in one place is reflected everywhere on the page.
 */
const selected = new Map<string, string>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSelectedModel(productSlug: string, fallbackId: string) {
  const id = useSyncExternalStore(
    subscribe,
    () => selected.get(productSlug) ?? fallbackId,
    () => fallbackId,
  );
  const select = useCallback(
    (next: string) => {
      if (selected.get(productSlug) === next) return;
      selected.set(productSlug, next);
      listeners.forEach((listener) => listener());
    },
    [productSlug],
  );
  return [id, select] as const;
}
