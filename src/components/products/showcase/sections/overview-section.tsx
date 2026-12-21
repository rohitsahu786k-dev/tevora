import { ProductSpecs } from "@/components/products/single/product-sections";
import {
  DesignedForCarousel,
  type DesignedForLink,
} from "./designed-for-carousel";

/**
 * Checks / planning section. Renders the shared "at a glance" table so it
 * matches the Specifications section on every page.
 */
export function OverviewSection({
  id = "overview",
  aside,
  eyebrow = "Overview",
  title,
  columns = ["Check", "What to confirm"],
  statement,
  pillars,
  links,
}: {
  id?: string;
  aside?: { title: string; copy: string };
  eyebrow?: string;
  title: string;
  columns?: string[];
  statement: string;
  pillars: { label: string; copy: string }[];
  links: DesignedForLink[];
}) {
  if (!statement.trim() && !pillars.length && !links.length) return null;

  return (
    <>
      {(statement.trim() || pillars.length > 0) && (
        <ProductSpecs
          id={id}
          name={title}
          eyebrow={eyebrow}
          title={title}
          description={statement.trim() || undefined}
          note={aside ? `${aside.title}: ${aside.copy}` : undefined}
          columns={columns}
          specifications={pillars.map((pillar) => [pillar.label, pillar.copy])}
        />
      )}
      {links.length > 0 && (
        <div className="site-content pb-12">
          <DesignedForCarousel links={links} />
        </div>
      )}
    </>
  );
}
