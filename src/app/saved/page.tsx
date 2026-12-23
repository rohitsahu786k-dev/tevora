import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { hasEmailConfig } from "@/lib/server/email";
import { ArrowUpRight } from "lucide-react";
import Link from "@/components/navigation/page-link";
import { quoteItems } from "@/lib/products/quote-items";
import { QuoteForm } from "@/components/products/saved-quote";
export const generateMetadata = () =>
  createWordPressMetadata({
    title: "Saved items",
    description:
      "Review your saved products and accessories and request a project quote.",
    path: "/saved",
    noIndex: true,
  });
export default async function SavedPage() {
  const directory = Object.fromEntries(await quoteItems());
  return (
    <main id="main-content" className="site-content py-12 md:py-20">
      <header className="mb-9 flex flex-col gap-6 md:mb-12 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="type-h2">Saved items</h1>
          <p className="text-ink-muted mt-3">
            Review quantities and request one quote for your products and
            accessories.
          </p>
        </div>
        <nav
          aria-label="Continue browsing"
          className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold"
        >
          {(["products", "accessories"] as const).map((category) => (
            <Link
              key={category}
              href={`/${category}` as const}
              className="border-line hover:border-accent hover:text-accent inline-flex min-h-11 items-center gap-2 border-b"
            >
              Browse {category}
              <ArrowUpRight aria-hidden className="text-accent size-4" />
            </Link>
          ))}
        </nav>
      </header>
      <QuoteForm
        online={Boolean(
          hasEmailConfig() &&
          process.env.INTERNAL_NOTIFICATION_EMAIL &&
          process.env.PROJECT_ENQUIRY_DELIVERY_ENABLED === "true",
        )}
        directory={directory}
      />
    </main>
  );
}
