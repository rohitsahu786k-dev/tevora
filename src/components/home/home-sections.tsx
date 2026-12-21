import Image from "next/image";
import Link from "next/link";
import { SecondaryButton, PrimaryButton } from "@/components/ui/button";
import {
  ArrowUpRight,
  Cable,
  DraftingCompass,
  Files,
  SlidersHorizontal,
} from "lucide-react";
import { productFamilies, sectors, spaces } from "@/content";
import { routes } from "@/lib/routes";
import {
  wordpressQuery,
  wordpressMediaUrl,
  type WordPressPost,
} from "@/lib/cms/wordpress";
import { formatPostDate } from "@/lib/cms/post-format";

const heading =
  "text-[clamp(2.25rem,4vw,5rem)] leading-[1.06] font-semibold tracking-[-.055em]";

export function BrandStrip() {
  const facts = [
    [productFamilies.length, "Product families", routes.products],
    [spaces.length, "Room types", routes.spaces],
    [sectors.length, "Industries", routes.sectors],
  ] as const;
  return (
    <section
      aria-label="ONESPACE at a glance"
      className="text-brand-950 bg-white"
    >
      <div className="mx-auto grid w-[90%] items-center gap-6 py-9 lg:grid-cols-[2fr_3fr] lg:py-12">
        <Link href={routes.company} className="group text-center lg:text-left">
          <span className="type-eyebrow text-accent">
            ONESPACE Technology Furniture
          </span>
          <span className="mt-2 flex items-center justify-center gap-2 text-lg font-medium tracking-tight lg:justify-start xl:text-2xl">
            A subsidiary of OnePWS Pvt. Ltd. <ArrowUpRight size={18} />
          </span>
        </Link>
        <div className="divide-line grid grid-cols-3 divide-x">
          {facts.map(([count, label, href]) => (
            <Link
              key={label}
              href={href}
              className="hover:text-accent text-center"
            >
              <strong className="block text-4xl font-medium tracking-tighter md:text-5xl">
                {count}
              </strong>
              <span className="text-ink-muted mt-2 block text-xs md:text-sm">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Industries() {
  return (
    <section
      id="industries"
      aria-labelledby="industry-title"
      className="bg-accent-light text-brand-900 scroll-mt-20"
    >
      <div className="mx-auto grid w-[90%] items-center gap-8 py-14 lg:grid-cols-[1fr_2.25fr] lg:gap-[5%] lg:py-20 xl:py-24">
        <h2 id="industry-title" className={heading}>
          Industries{" "}
          <em className="text-accent whitespace-nowrap lg:block">we serve</em>
        </h2>
        <ul className="grid grid-cols-2 gap-x-4 sm:gap-x-8 md:grid-cols-3 lg:gap-x-[5%]">
          {sectors.map(({ slug, name }) => (
            <li key={slug} className="border-brand-900/20 border-b">
              <Link
                href={routes.sector(slug)}
                className="hover:text-accent focus-visible:text-accent relative flex h-full min-h-14 items-center py-3 text-[0.95rem] leading-tight font-medium tracking-tight transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:scale-x-0 after:bg-current hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-safe:after:transition-transform sm:min-h-16 sm:text-base xl:min-h-18 xl:text-lg 2xl:text-xl"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function WhyOnespace() {
  return (
    <section className="mx-auto grid w-[90%] items-center gap-10 py-16 lg:grid-cols-2 lg:gap-[7%] lg:py-24">
      <div>
        <p className="type-eyebrow text-accent mb-5">Our approach</p>
        <h2 className={heading}>Why ONESPACE?</h2>
        <p className="text-ink-muted mt-5 max-w-lg text-lg">
          A room works better when the architect, AV integrator and furniture
          designer start with the same plan. We help them resolve three
          questions before installation.
        </p>
        <div className="mt-8">
          {[
            [
              "Can everyone see and be seen?",
              "We check where people sit, what the camera captures and whether the back row can see the screen.",
            ],
            [
              "Where will people connect?",
              "We map where people teach, present and share a screen, then place power and data connections where they use them.",
            ],
            [
              "How will technicians get access?",
              "We plan cable routes, ventilation and access around the equipment your team needs to service.",
            ],
          ].map(([title, body], i) => (
            <div key={title} className="border-line flex gap-5 border-t py-5">
              <span className="text-accent mt-1 font-mono text-xs">
                0{i + 1}
              </span>
              <div>
                <h3 className="text-xl font-semibold tracking-tight">
                  {title}
                </h3>
                <p className="text-ink-muted mt-1 max-w-lg leading-relaxed">
                  {body}
                </p>
              </div>
            </div>
          ))}
        </div>
        <SecondaryButton asChild>
          <Link href={routes.designSupport}>
            Explore design support <ArrowUpRight size={17} />
          </Link>
        </SecondaryButton>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl lg:aspect-auto lg:h-full lg:min-h-112">
        <Image
          src="/media/home/technology-learning-hero.png"
          alt="Shared workspace with seating, displays and meeting areas"
          fill
          quality={78}
          // The tall desktop crop needs the full landscape image to stay sharp.
          sizes="(min-width: 1024px) 1672px, 120vw"
          className="object-cover"
        />
      </div>
    </section>
  );
}

export function PlanningTools() {
  const tools = [
    [
      DraftingCompass,
      "Design support",
      "Review your floor plan, equipment list and installation requirements.",
      routes.designSupport,
    ],
    [
      Cable,
      "Accessories",
      "Find camera mounts, power modules, equipment shelves and cable trays.",
      routes.accessories,
    ],
    [
      SlidersHorizontal,
      "Product configurator",
      "Select models, review options and build a project list for a quote.",
      routes.configure,
    ],
    [
      Files,
      "Resource library",
      "Browse brochures and request product drawings, data sheets and BIM files.",
      routes.resources,
    ],
  ] as const;
  return (
    <section id="resources" className="bg-[#f5f6f4] py-16 lg:py-20">
      <div className="mx-auto w-[90%]">
        <p className="type-eyebrow text-accent mb-4">Project resources</p>
        <h2 className={heading}>Plan your installation</h2>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {tools.map(([Icon, title, description, href]) => (
            <Link
              key={title}
              href={href}
              className="group hover:bg-brand-900 rounded-2xl bg-white p-6 hover:text-white"
            >
              <Icon
                className="text-accent mb-9 group-hover:text-emerald-200"
                size={30}
                strokeWidth={1.5}
              />
              <h3 className="flex items-center justify-between gap-2 text-xl font-semibold tracking-tight">
                {title}
                <ArrowUpRight size={18} />
              </h3>
              <p className="text-ink-muted mt-3 leading-relaxed group-hover:text-white/80">
                {description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function LatestArticles() {
  const result = await wordpressQuery<{
    posts: {
      nodes: Pick<WordPressPost, "title" | "date" | "slug" | "featuredImage">[];
    };
  }>(`
    query HomepageArticles {
      posts(first: 3, where: {orderby: {field: DATE, order: DESC}}) {
        nodes { title date slug featuredImage { node { sourceUrl altText } } }
      }
    }`).catch((error) => {
    console.error("Unable to load homepage articles", error);
    return null;
  });
  const posts = result?.posts.nodes ?? [];
  return (
    <section className="mx-auto w-[90%] py-16 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className={heading}>
          {posts.length ? "Latest articles" : "Planning guides"}
        </h2>
        <SecondaryButton asChild>
          <Link href={routes.posts}>
            All articles <ArrowUpRight size={17} />
          </Link>
        </SecondaryButton>
      </div>
      {posts.length ? (
        <div className="mt-9 grid gap-8 md:grid-cols-3">
          {posts.map((post, i) => {
            const image = post.featuredImage?.node;
            const src = wordpressMediaUrl(image?.sourceUrl);
            return (
              <Link
                key={post.slug}
                href={routes.post(post.slug)}
                className="group"
              >
                <div className="bg-brand-900 relative mb-5 aspect-[1.65] overflow-hidden rounded-2xl">
                  <Image
                    src={
                      src ??
                      `/media/spaces/generated/${["boardroom", "lecture-theatre", "control-room"][i]}.png`
                    }
                    unoptimized={!!src}
                    fill
                    sizes="(min-width:768px) 30vw,90vw"
                    alt={image?.altText ?? ""}
                    className="object-cover group-hover:scale-105 motion-safe:transition-transform motion-safe:duration-500"
                  />
                </div>
                <time className="type-eyebrow text-accent" dateTime={post.date}>
                  {formatPostDate(post.date)}
                </time>
                <h3 className="group-hover:text-accent mt-2 text-xl leading-snug font-semibold tracking-tight xl:text-2xl">
                  {post.title}
                </h3>
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="text-ink-muted mt-4">
          Explore practical advice on equipment selection, accessibility and
          cable management.
        </p>
      )}
    </section>
  );
}

export function Partnership() {
  return (
    <section className="bg-brand-950 relative isolate overflow-hidden text-white">
      <Image
        src="/images/01_Corporate_and_Workplaces/09_modern_collaborative_office_workspace.webp"
        fill
        sizes="100vw"
        alt=""
        className="-z-20 object-cover object-center"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#031b16]/95 via-[#031b16]/80 to-[#031b16]/30 max-md:bg-black/30" />
      <div className="mx-auto w-[90%] py-20 lg:py-28">
        <p className="type-eyebrow mb-5 text-[#beefd9]">Partner network</p>
        <h2 className={heading}>Partner with ONESPACE</h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/90">
          We work with AV integrators, consultants, dealers and distributors.
          Bring us a project brief and we’ll help you select furniture, check
          equipment fit and prepare specifications for your client.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3 max-sm:flex-col max-sm:items-stretch">
          <PrimaryButton asChild inverse>
            <Link href={routes.partnerApply}>
              Become a partner <ArrowUpRight size={17} />
            </Link>
          </PrimaryButton>
          <SecondaryButton asChild inverse>
            <Link href={routes.partners}>
              Explore partnerships <ArrowUpRight size={17} />
            </Link>
          </SecondaryButton>
        </div>
      </div>
    </section>
  );
}
