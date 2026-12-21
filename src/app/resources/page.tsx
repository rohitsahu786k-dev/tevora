import { getPageSettings } from "@/lib/cms/page-settings";
import { ManagedHero } from "@/components/cms/managed-hero";
import { ProjectCta } from "@/components/layout/project-cta";
import { Suspense } from "react";
import { Boxes, Download, FileCheck2, FileText } from "lucide-react";
import { ResourceBrowser } from "@/components/resources/resource-browser";
import { ProductBrowserSkeleton } from "@/components/products/product-browser-skeleton";
import { PrimaryButton } from "@/components/ui/button";

import { Container, Eyebrow, Section } from "@/components/ui/system";
import { resources as localResources, publishedResources } from "@/content";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { routes } from "@/lib/routes";

export function generateMetadata() {
  return createWordPressMetadata({
    title: "Resources",
    description:
      "Browse ONESPACE product brochures, data sheets, CAD, BIM, Revit, STEP, planning guides and project documentation",
    path: routes.resources,
  });
}

const resourceActions = [
  {
    icon: FileText,
    title: "Review",
    text: "Find brochures, data sheets and planning guides.",
  },
  {
    icon: Boxes,
    title: "Coordinate",
    text: "Locate CAD, BIM, Revit and STEP files for design checks.",
  },
  {
    icon: FileCheck2,
    title: "Request",
    text: "Request controlled technical files from Design Support.",
  },
];

export default async function ResourcesPage() {
  const copy = await getPageSettings(routes.resources);
  const resources =
    copy.resources ??
    (publishedResources.length ? publishedResources : localResources);
  const resourceStats = [
    { label: "Records", value: resources.length.toString() },
    { label: "Formats", value: "PDF, DWG, BIM, RVT, STEP" },
    { label: "Access", value: "By request" },
  ];

  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <ManagedHero
        path="/resources"
        eyebrow="Resources"
        className="[&_h1]:max-w-none [&_h1]:text-[clamp(2.25rem,4.6vw,5rem)] [&_h1]:leading-[1.04] [&_h1]:tracking-[-0.055em]"
        title={
          <>
            Project files for planning,
            <br className="hidden lg:block" />{" "}
            <span className="text-ink-muted">
              coordination and specification.
            </span>
          </>
        }
        description="Search ONESPACE brochures, data sheets, drawings, BIM objects, Revit families, STEP files and planning guides. Controlled files are available by request."
        actions={
          <PrimaryButton asChild arrow>
            <a href="#resource-library">Browse Library</a>
          </PrimaryButton>
        }
      />

      <Section tone="white" className="py-8 md:py-10">
        <Container className="grid gap-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-4">
            <Eyebrow>Download access</Eyebrow>
            <p className="type-body-sm text-ink-muted mt-3 max-w-md">
              Public records can be reviewed immediately. Controlled files
              require approval from Design Support.
            </p>
          </div>
          <dl className="border-line grid gap-px border sm:grid-cols-3 md:col-span-8">
            {resourceStats.map((item) => (
              <div key={item.label} className="bg-surface p-4 md:p-5">
                <dt className="type-spec-label text-ink-muted">{item.label}</dt>
                <dd className="type-body-sm mt-2">{item.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </Section>

      <Section tone="white" className="py-8 md:py-10">
        <Container>
          <div className="border-line bg-line flex gap-px overflow-x-auto border md:grid md:grid-cols-3 md:overflow-visible">
            {resourceActions.map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="bg-surface flex min-w-[16rem] gap-4 p-4 md:min-w-0 md:p-5"
              >
                <Icon
                  aria-hidden
                  className="text-accent mt-1 size-5 shrink-0"
                />
                <div>
                  <h2 className="type-h4">{title}</h2>
                  <p className="type-body-sm text-ink-muted mt-2">{text}</p>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      <Section id="resource-library" className="py-8 md:py-12">
        <Container>
          <div className="mb-5 grid gap-4 md:mb-6 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <Eyebrow>Resource Library</Eyebrow>
              <h2 className="type-h3 mt-3 max-w-3xl text-balance">
                Search by family, product, format, sector or space.
              </h2>
              <p className="type-body-sm text-ink-muted mt-3 max-w-3xl">
                Filter the library to the file set your project team needs. If a
                file is controlled, request access and ONESPACE will confirm the
                correct release path.
              </p>
            </div>
            <div className="text-ink-muted flex items-center gap-3 text-sm">
              <Download aria-hidden className="text-accent size-4" />
              Current files are released through ONESPACE access.
            </div>
          </div>
          <Suspense fallback={<ProductBrowserSkeleton />}>
            <ResourceBrowser
              resources={resources.map((resource) => ({
                ...resource,
                file: null,
              }))}
            />
          </Suspense>
        </Container>
      </Section>

      <ProjectCta
        title="Need a coordinated pack?"
        description="Share the product families, spaces and project stage. ONESPACE can confirm the drawings, models, finish references and notes that match the requirement."
        primaryAction={{
          href: routes.contact,
          label: "Contact Design Support",
        }}
      />
      <WordPressPageContent path={routes.resources} />
    </main>
  );
}
