import renderGallery from "@/content/product-render-gallery.json";

/** Lead real render for the first of these products that has one. */
export function getLeadRender(slugs: string[]) {
  const render = slugs
    .map(
      (slug) =>
        renderGallery[
          (slug === "huddle-table"
            ? "huddle"
            : slug) as keyof typeof renderGallery
        ]?.[0],
    )
    .find(Boolean);
  // The same content-hashed files are bundled in public/onespace-renders.
  return render
    ? {
        src: `/onespace-renders/${render.src.split("/").pop()}`,
        alt: render.alt,
      }
    : undefined;
}
