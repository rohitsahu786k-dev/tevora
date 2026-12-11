import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Cpu,
  Download,
  FileText,
  Layers,
  Lock,
  Users,
  Wrench,
} from "lucide-react";
import {
  Container,
  EmptyState,
  Eyebrow,
  Section,
  SectionHeader,
} from "@/components/ui/system";
import { PrimaryButton } from "@/components/ui/button";
import { ProductCard } from "@/components/products/product-card";
import type { ProductDocument } from "@/lib/products/experience";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import type { Accessory, Finish, Product } from "@/types/content";

/* ── 03 · Overview and benefits ─────────────────────────────────────── */

export function BenefitsSection({
  blocks,
  links,
}: {
  blocks: { label: string; copy: string }[];
  links: { href: string; label: string }[];
}) {
  const icons = [Layers, Users, Cpu, Wrench];
  return (
    <Section tone="dark">
      <Container>
        <SectionHeader
          eyebrow="Product introduction"
          title="A clear physical position for technology."
        />
        <div className="grid gap-px border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-4">
          {blocks.map(({ label, copy }, index) => {
            const Icon = icons[index % icons.length]!;
            return (
              <article key={label} className="bg-brand-950 p-6">
                <span
                  aria-hidden
                  className="grid size-11 place-items-center border border-white/25 text-emerald-300"
                >
                  <Icon className="size-5" strokeWidth={1.5} />
                </span>
                <h3 className="type-spec-label mt-6 text-emerald-300">
                  {label}
                </h3>
                <p className="type-body-sm mt-3 text-white/75">{copy}</p>
              </article>
            );
          })}
        </div>
        {links.length > 0 && (
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Suited to">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href as never}
                  className="inline-flex min-h-11 items-center border border-white/25 px-4 text-sm hover:border-emerald-300"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </Section>
  );
}

/* ── 04 · Features and technology ───────────────────────────────────── */

export type FeatureItem = {
  title: string;
  topic: string;
  body: string;
  note?: string;
  media: string;
  alt: string;
};

export function FeatureShowcase({ items }: { items: FeatureItem[] }) {
  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="Feature stories"
          title="Technology considered through the furniture"
          description="See how the series supports equipment, users and room planning before the final specification is confirmed."
        />
        <ol className="divide-line divide-y">
          {items.map((item, index) => (
            <li
              key={item.title}
              className="grid items-center gap-8 py-10 first:pt-0 last:pb-0 md:grid-cols-2 md:gap-14 md:py-14"
            >
              <div
                className={cn(
                  "border-line relative aspect-[4/3] overflow-hidden border bg-white",
                  index % 2 === 1 && "md:order-2",
                )}
              >
                <Image
                  src={item.media}
                  alt={item.alt}
                  fill
                  sizes="(min-width:768px) 46vw, 100vw"
                  className="object-contain"
                />
              </div>
              <div>
                <p className="type-eyebrow text-accent">
                  {String(index + 1).padStart(2, "0")} · {item.topic}
                </p>
                <h3 className="type-h2 mt-4 text-balance">{item.title}</h3>
                <p className="type-body-lg text-ink-muted mt-4">{item.body}</p>
                {item.note && (
                  <p className="border-accent bg-accent-light type-body-sm mt-6 border-l-2 p-4">
                    {item.note}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}

/* ── 06 · Options ───────────────────────────────────────────────────── */

export function OptionsSection({
  product,
  finishes,
}: {
  product: Pick<
    Product,
    "variants" | "model" | "configurable" | "customisable"
  >;
  finishes: Finish[];
}) {
  const groups: { title: string; items: { name: string; note?: string }[] }[] =
    [];
  if (product.model)
    groups.push({ title: "Model", items: [{ name: product.model }] });
  if (product.variants.length)
    groups.push({
      title: "Variants",
      items: product.variants.map((name) => ({ name })),
    });
  if (finishes.length)
    groups.push({
      title: "Finishes",
      items: finishes.map(({ name, code, description }) => ({
        name: code ? `${name} (${code})` : name,
        note: description,
      })),
    });
  const flags = [
    product.configurable && "Configurable for the project",
    product.customisable && "Customisation available",
  ].filter((value): value is string => Boolean(value));
  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="Variants"
          title="Options discussed during specification"
          description="Sizes, finishes, mounting details and equipment fit are selected with the project team."
        />
        {groups.length ? (
          <div className="border-line bg-line grid gap-px border md:grid-cols-3">
            {groups.map((group) => (
              <section key={group.title} className="bg-surface p-6">
                <h3 className="type-h5">{group.title}</h3>
                <ul className="mt-5 space-y-3">
                  {group.items.map((item) => (
                    <li key={item.name} className="type-body-sm">
                      <span className="font-medium">{item.name}</span>
                      {item.note && (
                        <span className="text-ink-muted block">
                          {item.note}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {flags.length > 0 && (
              <section className="bg-surface p-6">
                <h3 className="type-h5">Project options</h3>
                <ul className="type-body-sm mt-5 space-y-3">
                  {flags.map((flag) => (
                    <li key={flag}>{flag}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        ) : (
          <EmptyState
            title="Project-specific options are reviewed with ONESPACE"
            description="Share the room, equipment list and installation goals so the right size, finish and configuration can be selected."
          />
        )}
      </Container>
    </Section>
  );
}

/* ── 07 · Technical information ─────────────────────────────────────── */

export type SpecGroup = {
  name: string;
  items: {
    label: string;
    value: string | null;
    unit?: string;
    note?: string;
  }[];
};

export function SpecificationSection({
  groups,
  datasheet,
}: {
  groups: SpecGroup[];
  datasheet?: ProductDocument;
}) {
  return (
    <Section tone="dark">
      <Container>
        <SectionHeader
          eyebrow="Technical specifications"
          title="Technical information for project review"
          description="Dimensions, equipment capacity and compatibility are confirmed against the room and device schedule."
          action={
            datasheet ? (
              <a
                href={datasheet.href}
                download
                className="inline-flex min-h-11 items-center gap-2 border border-white/40 px-4 text-sm font-semibold hover:border-emerald-300"
              >
                <Download aria-hidden className="size-4" />
                {datasheet.title} ({datasheet.format})
              </a>
            ) : undefined
          }
        />
        <div className="grid gap-px border border-white/20 bg-white/20 md:grid-cols-2">
          {groups.map((group, index) => {
            const number = String(index + 1).padStart(2, "0");
            return group.items.length ? (
              <details
                key={group.name}
                open
                className="group bg-brand-950 p-5 md:min-h-36"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 focus-visible:outline-offset-4">
                  <h3 className="type-h5">{group.name}</h3>
                  <span className="flex items-center gap-3">
                    <span className="type-model text-white/35">{number}</span>
                    <ChevronDown
                      aria-hidden
                      className="size-4 transition-transform group-open:rotate-180"
                    />
                  </span>
                </summary>
                <dl className="mt-6 divide-y divide-white/15 border-y border-white/15">
                  {group.items.map((item) => (
                    <div
                      key={item.label}
                      className="grid gap-1 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:gap-4"
                    >
                      <dt className="type-body-sm text-white/60">
                        {item.label}
                      </dt>
                      <dd className="type-technical">
                        {[item.value, item.unit].filter(Boolean).join(" ")}
                        {item.note && (
                          <span className="mt-1 block text-xs text-white/50">
                            {item.note}
                          </span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>
            ) : (
              <section
                key={group.name}
                className="bg-brand-950 p-5 md:min-h-36"
              >
                <div className="flex justify-between">
                  <h3 className="type-h5">{group.name}</h3>
                  <span className="type-model text-white/35">{number}</span>
                </div>
                <p className="type-technical mt-10 text-white/50">
                  Confirmed during project review.
                </p>
              </section>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}

/* ── 08 · Accessories ───────────────────────────────────────────────── */

export function AccessorySection({
  accessories,
  paired,
}: {
  accessories: Accessory[];
  paired: ReadonlySet<string>;
}) {
  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="Compatible accessories"
          title="Accessory groups that extend this series"
          description="These groups help adapt the product for displays, cameras, power, cable routing, mobility and service needs."
        />
        <div className="border-line bg-line grid gap-px border sm:grid-cols-2 lg:grid-cols-3">
          {accessories.map((accessory) => {
            const image = accessory.heroMedia?.image;
            const isPaired = paired.has(accessory.slug);
            return (
              <Link
                key={accessory.slug}
                href={routes.accessory(accessory.slug)}
                className="bg-canvas hover:bg-accent-light group flex min-h-36 gap-4 p-5 transition-colors"
              >
                {image && (
                  <span className="relative hidden size-20 shrink-0 bg-white sm:block">
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      sizes="80px"
                      className="object-contain"
                    />
                  </span>
                )}
                <span className="flex flex-1 flex-col justify-between gap-6">
                  <span>
                    <span className="flex items-start justify-between gap-3">
                      <span className="type-h4 block">{accessory.name}</span>
                      <ArrowRight
                        aria-hidden
                        className="text-accent mt-1 size-4 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                      />
                    </span>
                    {accessory.descriptor && (
                      <span className="type-body-sm text-ink-muted mt-2 block">
                        {accessory.descriptor}
                      </span>
                    )}
                  </span>
                  <span className="type-technical text-ink-muted block">
                    {isPaired
                      ? "Commonly paired - confirm final fit during project review."
                      : "Available when project requirements call for it."}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
        <dl className="bg-line mt-8 grid gap-px md:grid-cols-3">
          {[
            [
              "Required components",
              "Base product required; accessory selections depend on room and device requirements.",
            ],
            [
              "Compatibility notes",
              "Compatibility is confirmed during project review.",
            ],
            [
              "Excluded combinations",
              "Exclusions are checked against selected equipment and installation conditions.",
            ],
          ].map(([term, description]) => (
            <div key={term} className="bg-canvas p-5">
              <dt className="type-spec-label text-ink-muted">{term}</dt>
              <dd className="type-body-sm mt-4">{description}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </Section>
  );
}

/* ── 09 · Resources ─────────────────────────────────────────────────── */

export function ResourceSection({
  documents,
  resourceTypes,
}: {
  documents: ProductDocument[];
  resourceTypes: string[];
}) {
  return (
    <section id="resources" className="bg-surface scroll-mt-24 py-12 md:py-16">
      <Container>
        <SectionHeader
          eyebrow="Resources"
          title="Product files and documentation"
          description="Download drawings, data sheets and project files after signing in with an approved ONESPACE login."
        />
        {documents.length > 0 && (
          <ul
            aria-label="Available downloads"
            className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {documents.map((document) => (
              <li key={document.id}>
                <a
                  href={document.href}
                  download
                  className="border-line hover:border-accent group flex h-full items-center gap-4 border bg-white p-4 transition-colors"
                >
                  <span className="bg-accent-light text-brand-900 grid size-11 shrink-0 place-items-center">
                    <FileText aria-hidden className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="type-body-sm block font-semibold">
                      {document.title}
                    </span>
                    <span className="type-caption text-ink-muted block">
                      {document.kindLabel} · {document.format}
                      {document.size ? ` · ${document.size}` : ""}
                    </span>
                  </span>
                  <Download
                    aria-hidden
                    className="text-accent size-5 shrink-0"
                  />
                  <span className="sr-only">Download</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <div className="border-line bg-line grid gap-px border sm:grid-cols-2 lg:grid-cols-5">
          {resourceTypes.map((resource) => (
            <div
              key={resource}
              className="bg-surface grid min-h-32 content-between p-5"
            >
              <Lock aria-hidden className="text-accent size-4" />
              <div>
                <h3 className="type-h5">{resource}</h3>
                <p className="type-caption text-ink-muted mt-2">
                  ONESPACE login required
                </p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ── 10 · Related products ──────────────────────────────────────────── */

export function RelatedProducts({
  products,
}: {
  products: Pick<Product, "slug" | "title" | "summary">[];
}) {
  if (!products.length) return null;
  return (
    <Section tone="white">
      <Container>
        <SectionHeader
          eyebrow="Related products"
          title="More from this product family"
        />
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.slug}
              entry={product}
              href={routes.product(product.slug)}
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}

/* ── 11 · Consultation ──────────────────────────────────────────────── */

export function ConsultationBanner({
  productName,
  productSlug,
  image,
}: {
  productName: string;
  productSlug: string;
  image: { src: string; alt: string } | null;
}) {
  return (
    <Section tone="dark">
      <Container>
        <div className="grid items-center gap-10 md:grid-cols-12">
          <div className={image ? "md:col-span-7" : "md:col-span-12"}>
            <Eyebrow className="text-emerald-300">Project support</Eyebrow>
            <h2 className="type-section mt-5 text-balance">
              Discuss {productName} for your technology environment.
            </h2>
            <PrimaryButton
              asChild
              className="text-brand-950! hover:border-accent hover:bg-accent! mt-9 border-white bg-white! hover:text-white!"
            >
              <Link
                href={
                  `${routes.contact}?product=${encodeURIComponent(productSlug)}` as never
                }
              >
                Discuss Your Project{" "}
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </PrimaryButton>
          </div>
          {image && (
            <div className="relative aspect-[16/10] overflow-hidden border border-white/15 md:col-span-5">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width:768px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}
