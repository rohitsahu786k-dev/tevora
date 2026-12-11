import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { ProductCard } from "@/components/products/product-card";
import { PrimaryButton } from "@/components/ui/button";
import {
  Container,
  EmptyState,
  Eyebrow,
  MediaFrame,
  ResponsiveGrid,
  Section,
  SectionHeader,
} from "@/components/ui/system";
import { accessories, publishedProjects, sectors, spaces } from "@/content";
import { routes } from "@/lib/routes";
import { ProjectJsonLd } from "@/components/seo/json-ld";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import {
  getProjectGallery,
  getStorefrontProjects,
} from "@/lib/cms/wordpress-projects";
import { getStorefrontProducts } from "@/lib/cms/wordpress-products";

export function generateStaticParams() {
  return publishedProjects.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getStorefrontProjects()).find(
    (item) => item.slug === slug,
  );
  return project
    ? createWordPressMetadata(
        {
          title: project.seo.title,
          description: project.seo.description,
          path: routes.project(project.slug),
          type: "article",
          noIndex: project.dataStatus !== "verified",
        },
        project.wordpress ? { type: "onespace_project", slug } : undefined,
      )
    : {};
}
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [projects, products] = await Promise.all([
    getStorefrontProjects(),
    getStorefrontProducts(),
  ]);
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  const gallery = await getProjectGallery(project);
  const hero =
    project.gallery.find((media) => media.image)?.image ??
    gallery.find((media) => media.image)?.image;
  const sector = sectors.find((item) => item.id === project.sector);
  const projectSpaces = spaces.filter((item) =>
    project.spaces.includes(item.id),
  );
  const usedProducts = products.filter((item) =>
    project.productsUsed.includes(item.id),
  );
  const usedAccessories = accessories.filter((item) =>
    project.accessoriesUsed.includes(item.id),
  );
  const relatedProjects = projects.filter(
    (item) =>
      item.slug !== slug &&
      ((project.sector && item.sector === project.sector) ||
        item.spaces.some((space) => project.spaces.includes(space))),
  );
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <ProjectJsonLd project={project} sectorName={sector?.name} />
      <section className="bg-surface">
        <Container className="py-8 md:py-12">
          <Breadcrumbs
            items={[
              { label: "Projects", href: routes.projects },
              { label: project.projectName },
            ]}
          />
          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-end lg:col-span-5">
              <Eyebrow>{sector?.name ?? "Project"}</Eyebrow>
              <h1 className="type-h1 mt-7">{project.projectName}</h1>
              <p className="type-body-lg text-ink-muted mt-6">
                {project.summary}
              </p>
              <dl className="border-line mt-8 grid grid-cols-2 gap-6 border-t pt-6">
                <Meta label="Location" value={project.location} />
                <Meta label="Project type" value={project.projectType} />
                <Meta
                  label="Space"
                  value={projectSpaces.map((item) => item.name).join(", ")}
                />
                <Meta label="Status" value="Project example" />
              </dl>
            </div>
            <MediaFrame className="grid place-items-center lg:col-span-7">
              {hero ? (
                <Image
                  src={hero.src}
                  alt={hero.alt}
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover"
                />
              ) : (
                <span className="type-model text-ink-muted">
                  PROJECT APPLICATION IMAGE
                </span>
              )}
            </MediaFrame>
          </div>
        </Container>
      </section>
      <Section tone="dark">
        <Container>
          <div className="grid gap-12 md:grid-cols-12">
            <Eyebrow className="text-emerald-300 md:col-span-3">
              Project overview
            </Eyebrow>
            <div className="md:col-span-8">
              <h2 className="type-section">{project.summary}</h2>
              <p className="type-body mt-7 text-white/60">
                Use this application as a planning reference. Client-specific
                details are shared only when approved for publication.
              </p>
            </div>
          </div>
        </Container>
      </Section>
      <Section>
        <Container>
          <div className="grid gap-8 md:grid-cols-2">
            <Story
              eyebrow="Client challenge"
              title="The project requirement"
              copy={project.challenge}
            />
            <Story
              eyebrow="Design approach"
              title="The response"
              copy={project.approach}
            />
          </div>
        </Container>
      </Section>
      <Section tone="white">
        <Container>
          <SectionHeader
            eyebrow="Technology requirements"
            title="Technology considered in the brief"
          />
          {project.technologyRequirements.length ? (
            <EditorialList items={project.technologyRequirements} />
          ) : (
            <EmptyState
              title="Technology requirements are reviewed by project"
              description="Share the room brief and equipment schedule so ONESPACE can help identify the right product direction."
            />
          )}
        </Container>
      </Section>
      <Section>
        <Container>
          <SectionHeader
            eyebrow="Products used"
            title="Technology-furniture platforms"
          />
          {usedProducts.length ? (
            <ResponsiveGrid columns={3}>
              {usedProducts.map((product) => (
                <ProductCard
                  key={product.slug}
                  entry={product}
                  href={routes.product(product.slug)}
                />
              ))}
            </ResponsiveGrid>
          ) : (
            <EmptyState
              title="Product selections are project-specific"
              description="Discuss the space, users and equipment to shortlist the right ONESPACE products."
            />
          )}
        </Container>
      </Section>
      <Section tone="dark">
        <Container>
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <SectionHeader
                eyebrow="Accessories and integrations"
                title="Supporting components"
              />
              {usedAccessories.length ? (
                <EditorialList
                  items={usedAccessories.map((item) => item.name)}
                />
              ) : (
                <EmptyState
                  title="Integrations are confirmed during planning"
                  description="Accessory and equipment details depend on the selected product and room requirements."
                />
              )}
            </div>
            <div>
              <SectionHeader
                eyebrow="Technical highlights"
                title="Details to review"
              />
              <EmptyState
                title="Technical highlights are reviewed with ONESPACE"
                description="Dimensions, equipment details, compatibility and service access are confirmed for each project."
              />
            </div>
          </div>
        </Container>
      </Section>
      <Section>
        <Container>
          <SectionHeader eyebrow="Gallery" title="Project imagery" />
          {gallery.length ? (
            <div className="grid gap-6 md:grid-cols-2">
              {gallery.map((media, index) => (
                <MediaFrame
                  key={`${media.type}-${index}`}
                  className="grid place-items-center"
                >
                  {media.image ? (
                    <Image
                      src={media.image.src}
                      alt={media.image.alt}
                      fill
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <span className="type-model text-ink-muted">
                      {media.type} MEDIA
                    </span>
                  )}
                </MediaFrame>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Project imagery is available by request"
              description="Talk to ONESPACE about relevant visual references for similar applications."
            />
          )}
        </Container>
      </Section>
      <Section tone="white">
        <Container>
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <SectionHeader
                eyebrow="Outcomes"
                title="Published project outcomes"
              />
              {project.outcomes.length ? (
                <EditorialList items={project.outcomes} />
              ) : (
                <EmptyState
                  title="Outcomes depend on the project brief"
                  description="ONESPACE can help define the operational and integration goals for your room."
                />
              )}
            </div>
            <div>
              <SectionHeader
                eyebrow="Testimonial"
                title="The client perspective"
              />
              {project.testimonial ? (
                <blockquote className="border-accent border-l-2 pl-6">
                  <p className="type-h4">{project.testimonial.quote}</p>
                  <footer className="type-caption text-ink-muted mt-5">
                    {project.testimonial.attribution}
                  </footer>
                </blockquote>
              ) : (
                <EmptyState
                  title="Client references are shared selectively"
                  description="Ask ONESPACE about relevant experience for your sector or application."
                />
              )}
            </div>
          </div>
        </Container>
      </Section>
      <Section>
        <Container>
          <SectionHeader
            eyebrow="Related spaces"
            title="Explore the application context"
          />
          <div className="flex flex-wrap gap-2">
            {projectSpaces.map((space) => (
              <Link
                key={space.slug}
                href={routes.space(space.slug)}
                className="border-line hover:border-accent min-h-11 border px-4 py-3 text-sm font-semibold"
              >
                {space.name}
              </Link>
            ))}
          </div>
        </Container>
      </Section>
      <Section tone="white">
        <Container>
          <SectionHeader eyebrow="Related projects" title="More applications" />
          {relatedProjects.length ? (
            <div className="border-line bg-line grid gap-px border md:grid-cols-3">
              {relatedProjects.map((item) => (
                <Link
                  key={item.slug}
                  href={routes.project(item.slug)}
                  className="bg-surface grid min-h-44 content-between p-5"
                >
                  <span className="type-series text-accent">Project</span>
                  <div>
                    <h2 className="type-h3">{item.projectName}</h2>
                    <ArrowRight aria-hidden className="mt-5 size-4" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Related examples are available through ONESPACE"
              description="Discuss your application and we can point you toward relevant product and space examples."
            />
          )}
        </Container>
      </Section>
      <Section tone="dark">
        <Container>
          <div className="grid gap-10 md:grid-cols-12">
            <Eyebrow className="text-emerald-300 md:col-span-3">
              Start a project
            </Eyebrow>
            <div className="md:col-span-8">
              <h2 className="type-section">
                Let’s create the right platform for your technology.
              </h2>
              <PrimaryButton
                asChild
                className="text-brand-950! hover:border-accent hover:bg-accent! mt-9 border-white bg-white! hover:text-white!"
              >
                <Link href={routes.contact}>
                  Discuss Your Project{" "}
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </PrimaryButton>
            </div>
          </div>
        </Container>
      </Section>
      <WordPressPageContent path={routes.project(slug)} />
    </main>
  );
}
function Meta({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div>
      <dt className="type-spec-label">{label}</dt>
      <dd className="type-caption text-ink-muted mt-2">
        {value || "Discuss with ONESPACE"}
      </dd>
    </div>
  );
}
function Story({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: string;
  copy: string;
}) {
  return (
    <article>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="type-h2 mt-5">{title}</h2>
      <p className="type-body-lg text-ink-muted mt-6">{copy}</p>
    </article>
  );
}
function EditorialList({ items }: { items: string[] }) {
  return (
    <ol className="border-line border-t">
      {items.map((item, index) => (
        <li
          key={item}
          className="border-line grid min-h-20 grid-cols-[3rem_1fr] items-center border-b"
        >
          <span className="type-model text-accent">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="type-body-sm font-semibold">{item}</span>
        </li>
      ))}
    </ol>
  );
}
