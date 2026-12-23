import { readWordPress } from "@/lib/cms/read-wordpress";
import "server-only";
import { cache } from "react";
import { wordpressOrigin } from "./wordpress";
import {
  parseStorefrontSettings,
  type PageSettings,
} from "./storefront-settings";

const settings = cache(async () => {
  try {
    const response = await readWordPress(
      new URL(
        "/wp-json/wp/v2/pages?slug=onespace-storefront&per_page=1&_fields=content",
        wordpressOrigin,
      ),
      { next: { revalidate: 60 }, signal: AbortSignal.timeout(3500) },
    );
    if (!response.ok) return;
    const [page] = await response.json();
    if (page?.content?.rendered)
      return parseStorefrontSettings(page.content.rendered);
  } catch {
    console.warn(
      "WordPress storefront settings unavailable. Using page defaults.",
    );
  }
});

export async function getPageSettings(path: string): Promise<PageSettings> {
  return (await settings())?.get(path) ?? {};
}
