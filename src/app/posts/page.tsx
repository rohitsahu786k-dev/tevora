import Image from "next/image";
import Link from "@/components/navigation/page-link";
import { ArrowRight } from "lucide-react";
import { PostCard } from "@/components/posts/post-card";
import { PrimaryButton, SecondaryButton } from "@/components/ui/button";
import { Container, Eyebrow, Section } from "@/components/ui/system";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { formatPostDate, stripHtml } from "@/lib/cms/post-format";
import { getWordPressPosts, wordpressMediaUrl } from "@/lib/cms/wordpress";
import { routes } from "@/lib/routes";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { cn } from "@/lib/utils";

export function generateMetadata() {
  return createWordPressMetadata({
    title: "Posts",
    description:
      "Guides, planning advice and ideas for technology-integrated furniture from ONESPACE.",
    path: routes.posts,
  });
}

type PostsPageProps = { searchParams?: Promise<{ category?: string }> };

export default async function PostsPage({ searchParams }: PostsPageProps) {
  const [result, params] = await Promise.all([
    getWordPressPosts().catch(() => null),
    searchParams,
  ]);

  const posts = result ?? [];
  const categories = [
    ...new Map(
      posts.flatMap((post) =>
        post.categories.nodes.map((c) => [c.slug, c] as const),
      ),
    ).values(),
  ].sort((a, b) => a.name.localeCompare(b.name));
  const active = categories.find((c) => c.slug === params?.category);
  const visible = active
    ? posts.filter((p) =>
        p.categories.nodes.some((c) => c.slug === active.slug),
      )
    : posts;
  const [featured, ...rest] = visible;
  const featuredImage = featured?.featuredImage?.node;
  const featuredSrc = wordpressMediaUrl(featuredImage?.sourceUrl);

  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <section className="bg-brand-950 text-white">
        <Container className="grid gap-8 py-12 md:py-16 lg:grid-cols-[1fr_22rem] lg:items-end">
          <div>
            <Eyebrow className="text-emerald-300">Posts</Eyebrow>
            <h1 className="type-h1 mt-4 max-w-4xl text-balance">
              Insight for technology‑led spaces.
            </h1>
            <p className="type-body-lg mt-5 max-w-3xl text-white/74">
              Practical guides on specifying, planning and living with
              technology-integrated furniture, from lecture theatres and
              boardrooms to control rooms and public spaces.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <PrimaryButton asChild className="text-brand-950! bg-white!">
                <a href="#articles">
                  Browse articles <ArrowRight aria-hidden className="size-4" />
                </a>
              </PrimaryButton>
              <SecondaryButton
                asChild
                className="hover:text-brand-950 border-white/55 text-white hover:bg-white"
              >
                <Link href={routes.designSupport}>Talk to design support</Link>
              </SecondaryButton>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-px border border-white/18 bg-white/10">
            <div className="bg-brand-950 p-5">
              <dt className="type-model text-emerald-300 uppercase">
                Articles
              </dt>
              <dd className="type-h2 mt-2">{posts.length}</dd>
            </div>
            <div className="bg-brand-950 p-5">
              <dt className="type-model text-emerald-300 uppercase">Topics</dt>
              <dd className="type-h2 mt-2">{categories.length}</dd>
            </div>
          </dl>
        </Container>
      </section>

      <Section id="articles" tone="white" className="scroll-mt-24">
        <Container>
          {categories.length > 1 && (
            <nav
              aria-label="Filter articles by topic"
              className="border-line flex flex-wrap gap-2 border-b pb-6"
            >
              <FilterChip href={routes.posts} current={!active}>
                All
              </FilterChip>
              {categories.map((c) => (
                <FilterChip
                  key={c.slug}
                  href={`${routes.posts}?category=${c.slug}`}
                  current={active?.slug === c.slug}
                >
                  {c.name}
                </FilterChip>
              ))}
            </nav>
          )}

          {featured ? (
            <>
              <article
                className={cn(
                  "group border-line bg-surface hover:border-brand-900 relative mt-8 grid border transition-colors duration-300",
                  featuredSrc && "lg:grid-cols-[1.15fr_1fr]",
                )}
              >
                {featuredSrc && (
                  <div className="bg-surface-muted relative aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-[26rem]">
                    {featuredSrc && (
                      <Image
                        src={featuredSrc}
                        alt={featuredImage?.altText ?? ""}
                        fill
                        unoptimized
                        priority
                        sizes="(min-width: 1024px) 55vw, 100vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                )}
                <div className="flex flex-col justify-center p-6 md:p-10">
                  <p className="type-eyebrow text-accent">
                    Latest
                    {featured.categories.nodes[0] &&
                      ` · ${featured.categories.nodes[0].name}`}
                  </p>
                  <h2 className="type-h2 mt-4 text-balance">
                    <Link
                      href={routes.post(featured.slug) as never}
                      className="after:absolute after:inset-0 focus-visible:outline-none"
                    >
                      {featured.title}
                    </Link>
                  </h2>
                  <p className="type-body text-ink-muted mt-4 max-w-xl">
                    {stripHtml(featured.excerpt)}
                  </p>
                  <div className="mt-8 flex items-center gap-6">
                    <time
                      dateTime={featured.date}
                      className="type-model text-ink-muted uppercase"
                    >
                      {formatPostDate(featured.date)}
                    </time>
                    <span className="group-hover:text-accent inline-flex items-center gap-2 text-sm font-semibold transition-colors">
                      Read article
                      <ArrowRight
                        aria-hidden
                        className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </span>
                  </div>
                </div>
              </article>

              {rest.length > 0 && (
                <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((post) => (
                    <li key={post.slug}>
                      <PostCard post={post} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="type-body text-ink-muted mt-10">
              {result
                ? "No articles have been published yet."
                : "Articles are temporarily unavailable. Please try again in a moment."}
            </p>
          )}
        </Container>
      </Section>
      <WordPressPageContent path={routes.posts} />
    </main>
  );
}

function FilterChip({
  href,
  current,
  children,
}: {
  href: string;
  current: boolean;
  children: string;
}) {
  return (
    <Link
      href={href as never}
      aria-current={current ? "true" : undefined}
      scroll={false}
      className={cn(
        "inline-flex min-h-10 items-center border px-4 text-sm font-medium transition-colors",
        current
          ? "border-brand-950 bg-brand-950 text-white"
          : "border-line text-graphite hover:border-brand-900",
      )}
    >
      {children}
    </Link>
  );
}
