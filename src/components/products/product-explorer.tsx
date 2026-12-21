import { Container, Eyebrow, Section } from "@/components/ui/system";
import { productFamilies } from "@/content";
import { productConceptMediaBySlug } from "@/content/media";
import type { Product } from "@/types/content";
import { ExplorerControls } from "@/components/ui/explorer-controls";

export function ProductExplorer({
  title,
  heading,
  id,
  products,
  image,
  markers,
}: {
  title: string;
  heading?: string;
  id?: string;
  products: Product[];
  image: { src: string; alt: string };
  markers?: Record<string, [number, number]>;
}) {
  if (!products.length) return null;
  const items = products.map(
    ({ slug, name, summary, productFamily, series, heroMedia }) => ({
      slug,
      name,
      summary,
      label:
        productFamilies.find((family) => family.id === productFamily)?.name ??
        series,
      thumbnail: heroMedia?.image?.src ?? productConceptMediaBySlug[slug]?.src,
      marker: markers?.[slug],
    }),
  );

  return (
    <Section id={id} className="scroll-mt-20">
      <Container>
        <header className="mb-6 flex flex-wrap items-end justify-between gap-3 md:mb-8">
          <div>
            <Eyebrow>Recommended products</Eyebrow>
            <h2 className="type-h2 mt-3 text-balance">
              {heading ?? `Explore ${title}`}
            </h2>
          </div>
          <p className="type-body-sm text-ink-muted max-w-sm">
            {markers
              ? "Select a number in the room or choose a product below."
              : "Choose a product below to see its details."}
          </p>
        </header>
        <ExplorerControls
          image={{ src: image.src, alt: image.alt }}
          items={items}
        />
      </Container>
    </Section>
  );
}
