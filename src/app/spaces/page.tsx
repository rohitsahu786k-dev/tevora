import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  ImageReveal,
  MaskedHeading,
  ViewportReveal,
} from "@/components/motion";
import { SingleHeroImage } from "@/components/media/single-hero-image";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { Container, Eyebrow, Section } from "@/components/ui/system";
import { productFamilies, spaces } from "@/content";
import { mediaAssets } from "@/content/media";
import { spaceToProductFamilies } from "@/content/relationships";
import { routes } from "@/lib/routes";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { sharedElementStyle } from "@/lib/motion/shared-elements";
export function generateMetadata() {
  return createWordPressMetadata({
    title: "Spaces",
    description:
      "Explore ONESPACE product recommendations by room type, from learning spaces and meeting rooms to specialist and public environments.",
    path: routes.spaces,
  });
}

const groups = [
  "Education Spaces",
  "Corporate Spaces",
  "Specialist Spaces",
  "Public and Self-Service Spaces",
] as const;
export default function SpacesPage() {
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <Section className="py-10 md:py-12">
        <Container>
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Spaces" }]}
          />
          <div className="mt-8 grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
            <ViewportReveal className="min-w-0 lg:col-span-5">
              <Eyebrow>Spaces</Eyebrow>
              <MaskedHeading as="h1" className="type-h2 mt-5 max-w-4xl">
                Spaces shaped by technology
              </MaskedHeading>
              <p className="type-body-lg text-ink-muted mt-4 max-w-2xl">
                Choose the room type and see which ONESPACE product families
                help support presentation, collaboration, control, display and
                equipment integration.
              </p>
            </ViewportReveal>
            <ImageReveal priority className="min-w-0 lg:col-span-7">
              <SingleHeroImage
                image={mediaAssets.spacesMainHero}
                priority
                fit="cover"
                aspect="16/9"
                className="bg-transparent shadow-xl shadow-black/10"
              />
            </ImageReveal>
          </div>
        </Container>
      </Section>
      {groups.map((group, groupIndex) => (
        <Section
          key={group}
          id={group.toLowerCase().replaceAll(" ", "-")}
          tone={groupIndex % 2 ? "white" : "light"}
          className="py-10 md:py-12"
        >
          <Container>
            <div className="grid gap-8 md:grid-cols-12">
              <div className="md:col-span-3">
                <span className="type-model text-ink-muted">
                  0{groupIndex + 1}
                </span>
                <h2 className="type-h3 mt-4">{group}</h2>
              </div>
              <ol className="border-line bg-line grid gap-px border md:col-span-9 lg:grid-cols-2">
                {spaces
                  .filter((space) => space.group === group)
                  .map((space, index) => (
                    <li key={space.slug}>
                      <Link
                        href={routes.space(space.slug)}
                        style={sharedElementStyle("space", space.slug)}
                        className="motion-card group bg-surface hover:bg-accent-light grid min-h-44 content-between p-4 md:p-5"
                      >
                        <div>
                          <div className="flex justify-between">
                            <span className="type-model text-ink-muted">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <ArrowRight
                              aria-hidden
                              className="motion-arrow size-4"
                            />
                          </div>
                          <h3 className="type-h4 mt-5">{space.name}</h3>
                          <p className="type-body-sm text-ink-muted mt-2 line-clamp-2 max-w-2xl">
                            {space.summary}
                          </p>
                        </div>
                        <div className="border-line border-t pt-3">
                          <p className="type-spec-label text-ink-muted">
                            Relevant product families
                          </p>
                          <p className="type-caption mt-2">
                            {(spaceToProductFamilies[space.slug] ?? [])
                              .slice(0, 3)
                              .map(
                                (slug) =>
                                  productFamilies.find(
                                    (family) => family.slug === slug,
                                  )?.name,
                              )
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                          <span className="mt-3 inline-flex min-h-10 items-center text-sm font-semibold">
                            View space
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
              </ol>
            </div>
          </Container>
        </Section>
      ))}
      <WordPressPageContent path={routes.spaces} />
    </main>
  );
}
