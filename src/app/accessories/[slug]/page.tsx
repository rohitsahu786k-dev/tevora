import { getPageSettings } from "@/lib/cms/page-settings";
import { ShowcaseHero } from "@/components/products/showcase/showcase-hero";
import { DynamicProductSections } from "@/components/products/showcase/dynamic-product-sections";
import { QuoteRequestModal } from "@/components/products/quote-request-modal";
import { accessoryGuides } from "@/content/accessory-guides";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { accessories } from "@/content";
import { compatibilityProfileByAccessoryId } from "@/content/compatibility";
import { accessoryConceptMediaBySlug } from "@/content/media";
import { routes } from "@/lib/routes";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
export function generateStaticParams() {
  return accessories.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const accessory = accessories.find((item) => item.slug === slug);
  return accessory
    ? createWordPressMetadata({
        title: accessory.seo.title,
        image: accessoryConceptMediaBySlug[slug]
          ? { url: accessoryConceptMediaBySlug[slug].src, alt: accessory.name }
          : undefined,
        description: accessory.seo.description,
        path: routes.accessory(accessory.slug),
        noIndex: accessory.dataStatus !== "verified" || accessory.seo.noIndex,
      })
    : {};
}
export default async function AccessoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const accessory = accessories.find((item) => item.slug === slug);
  if (!accessory) notFound();
  const profile = compatibilityProfileByAccessoryId[accessory.id];
  if (!profile) notFound();
  const copy = await getPageSettings(routes.accessory(slug));
  const guide = accessoryGuides[slug];
  const media = accessoryConceptMediaBySlug[slug];
  const image =
    media?.kind === "image" ? { src: media.src, alt: media.alt } : undefined;
  const unavailable = profile.status === "not-compatible";
  const related = guide.related.flatMap((id) =>
    accessories.filter((item) => item.slug === id),
  );
  const specs = accessory.specifications
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.verified && item.value?.trim()),
    }))
    .filter((group) => group.items.length);
  const files = accessory.downloads.filter(
    (file) =>
      file.accessLevel === "public" && /^(https:\/\/|\/(?!\/))/.test(file.file),
  );
  return (
    <main id="main-content" tabIndex={-1} className="bg-white outline-none">
      <ShowcaseHero
        accessory
        productSlug={slug}
        productName={copy.title ?? accessory.name}
        eyebrow={guide.category}
        descriptor={copy.description ?? accessory.description}
        breadcrumbs={
          <Breadcrumbs
            items={[
              { label: "Home", href: routes.home },
              { label: "Accessories", href: routes.accessories },
              { label: accessory.name },
            ]}
          />
        }
        models={
          image
            ? guide.concepts.map(([name, ...crop]) => ({
                id: name,
                name,
                kind: "concept",
                studio: image.src,
                crop,
              }))
            : []
        }
        defaultModelId={null}
        image={image}
        representative
        stats={[]}
      />
      <DynamicProductSections
        accessory
        productSlug={slug}
        productName={accessory.name}
        overview={{
          eyebrow: "Compatibility checks",
          title: "Before you order",
          aside: {
            title: "Before ordering",
            copy: "These are concept views. Ask ONESPACE to confirm the fit with your furniture and equipment.",
          },
          statement: unavailable
            ? "Ask our team about alternative combinations."
            : guide.intro,
          pillars: guide.checks.map(([label, copy]) => ({ label, copy })),
          links: [],
        }}
        specs={
          specs.length
            ? {
                productName: accessory.name,
                groups: specs,
                options: [],
                image: image ? { ...image, mode: "studio" } : null,
                contactHref: routes.contact,
              }
            : undefined
        }
        faq={{
          productName: accessory.name,
          eyebrow: "Technical details",
          title: "Installation & resources",
          description: files.map((file) => (
            <a
              key={file.id}
              className="text-accent block underline"
              href={file.file}
              download
            >
              {file.title} ({file.fileFormat})
            </a>
          )),
          items: [
            {
              question: "Installation requirements",
              answer: [
                guide.installation,
                profile.requiredBaseProduct
                  ? "Include your ONESPACE furniture model in the request."
                  : "",
              ].join(" "),
            },
            {
              question: "Compatibility notes",
              answer: [guide.fit, ...profile.notes].join(" "),
            },
            {
              question: "Drawings & guides",
              answer:
                "Use the quote form to request data sheets, installation guides, CAD drawings, BIM files or care instructions. Include your furniture model so we can identify the right files.",
            },
          ],
        }}
        accessories={
          related.length
            ? {
                accessories: related,
                paired: new Set<string>(),
                preserveOrder: true,
                eyebrow: "Related accessories",
                title: "Complete your setup",
                description:
                  "Review these accessories alongside " +
                  accessory.name +
                  " and save them together for one quote.",
              }
            : undefined
        }
        cta={{
          productName: accessory.name,
          image: image ? { ...image, mode: "studio" } : null,
        }}
      />
      <QuoteRequestModal
        accessorySlug={slug}
        key={slug}
        productName={accessory.name}
      />
      <WordPressPageContent path={routes.accessory(slug)} />
    </main>
  );
}
