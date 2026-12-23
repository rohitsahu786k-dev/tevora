import Image from "next/image";
import Link from "@/components/navigation/page-link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { PostCard } from "@/components/posts/post-card";
import { ProjectCta } from "@/components/layout/project-cta";
import { Container, Eyebrow, Section } from "@/components/ui/system";
import {
  addHeadingIds,
  formatPostDate,
  readingMinutes,
  stripHtml,
} from "@/lib/cms/post-format";
import { sanitizeWordPressContent } from "@/lib/cms/wordpress-html";
import {
  getWordPressPost,
  getWordPressPosts,
  wordpressMediaUrl,
} from "@/lib/cms/wordpress";
import { getCanonicalUrl } from "@/lib/navigation/content-navigation";
import { routes } from "@/lib/routes";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";

const getPost = cache(async (slug: string) =>
  getWordPressPost(slug).catch(() => undefined),
);

type PostPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  const image = wordpressMediaUrl(post?.featuredImage?.node?.sourceUrl);
  return post
    ? createWordPressMetadata(
        {
          title: post.title,
          image: image
            ? {
                url: image,
                alt: post.featuredImage?.node?.altText || post.title,
              }
            : undefined,
          description:
            stripHtml(post.excerpt) ||
            stripHtml(post.content).slice(0, 158) ||
            post.title,
          path: routes.post(post.slug),
          type: "article",
        },
        { type: "posts", slug: post.slug },
      )
    : { robots: { index: false, follow: false } };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (post === undefined)
    return (
      <main id="main-content" className="mx-auto max-w-3xl px-6 py-24">
        <h1 className="text-3xl font-semibold">
          Article temporarily unavailable
        </h1>
        <p className="mt-4">Please try again in a moment.</p>
        <Link className="mt-6 inline-block underline" href={routes.posts}>
          Browse articles
        </Link>
      </main>
    );
  if (!post) notFound();

  const image = post.featuredImage?.node;
  const src = wordpressMediaUrl(image?.sourceUrl);
  const details = image?.mediaDetails;
  // Match the frame to the image so graphics are never cropped (clamped 4:3 to 16:9).
  const imageRatio =
    details?.width && details?.height
      ? Math.min(16 / 9, Math.max(4 / 3, details.width / details.height))
      : 16 / 9;
  const category = post.categories.nodes[0];
  const excerpt = stripHtml(post.excerpt);
  const { html, toc } = addHeadingIds(
    sanitizeWordPressContent(post.content ?? ""),
  );
  const minutes = readingMinutes(post.content);

  const related = (await getWordPressPosts().catch(() => []))
    .filter((p) => p.slug !== post.slug)
    .sort(
      (a, b) =>
        Number(b.categories.nodes.some((c) => c.slug === category?.slug)) -
        Number(a.categories.nodes.some((c) => c.slug === category?.slug)),
    )
    .slice(0, 3);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: excerpt,
    datePublished: post.date,
    dateModified: post.modified,
    image: src ?? undefined,
    mainEntityOfPage: getCanonicalUrl(routes.post(post.slug)),
    publisher: { "@type": "Organization", name: "ONESPACE" },
  };

  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <div className="border-line bg-surface border-b">
        <Container>
          <Breadcrumbs
            items={[
              { label: "Home", href: routes.home },
              { label: "Posts", href: routes.posts },
              { label: post.title },
            ]}
          />
        </Container>
      </div>

      <header className="bg-brand-950 text-white">
        <Container className="pt-12 pb-28 md:pt-16 md:pb-36">
          <div className="max-w-4xl">
            <Eyebrow className="text-emerald-300">
              {category ? (
                <Link
                  href={`${routes.posts}?category=${category.slug}` as never}
                  className="hover:underline"
                >
                  {category.name}
                </Link>
              ) : (
                "Article"
              )}
            </Eyebrow>
            <h1 className="type-h1 mt-4 text-balance">{post.title}</h1>
            {excerpt && (
              <p className="type-body-lg mt-5 max-w-3xl text-white/74">
                {excerpt}
              </p>
            )}
            <div className="type-model mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-white/70 uppercase">
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              <span className="inline-flex items-center gap-2">
                <Clock aria-hidden className="size-3.5" />
                {minutes} min read
              </span>
            </div>
          </div>
        </Container>
      </header>

      <Container>
        {src && (
          <div
            style={{ aspectRatio: imageRatio }}
            className="border-line relative -mt-20 overflow-hidden border bg-white shadow-xl md:-mt-28"
          >
            <Image
              src={src}
              alt={image?.altText ?? ""}
              fill
              priority
              unoptimized
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="object-cover"
            />
          </div>
        )}

        <div className="grid gap-12 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <article className="min-w-0">
            <div
              className="text-graphite [&_a]:text-accent [&_blockquote]:border-accent [&_li]:marker:text-accent max-w-3xl text-[1.0625rem] leading-8 wrap-anywhere [&_a]:underline [&_blockquote]:my-8 [&_blockquote]:border-l-4 [&_blockquote]:pl-6 [&_blockquote]:italic [&_h2]:mt-14 [&_h2]:mb-4 [&_h2]:scroll-mt-28 [&_h2]:text-[1.65rem] [&_h2]:leading-tight [&_h2]:font-semibold [&_h3]:mt-10 [&_h3]:mb-3 [&_h3]:text-xl [&_h3]:font-semibold [&_img]:my-8 [&_img]:h-auto [&_li]:pl-1 [&_ol]:my-6 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_p]:my-5 [&_p:first-child]:mt-0 [&_p:first-child]:text-xl [&_p:first-child]:leading-9 [&_ul]:my-6 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6"
              dangerouslySetInnerHTML={{ __html: html }}
            />

            {post.tags.nodes.length > 0 && (
              <ul
                aria-label="Tags"
                className="border-line mt-12 flex max-w-3xl flex-wrap gap-2 border-t pt-6"
              >
                {post.tags.nodes.map((tag) => (
                  <li
                    key={tag.slug}
                    className="border-line text-ink-muted border px-3 py-1.5 text-xs font-medium"
                  >
                    {tag.name}
                  </li>
                ))}
              </ul>
            )}

            <Link
              href={routes.posts as never}
              className="motion-link hover:text-accent mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
            >
              <ArrowLeft aria-hidden className="size-4" />
              All articles
            </Link>
          </article>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            {toc.length > 1 && (
              <nav
                aria-label="On this page"
                className="border-line bg-surface border p-6"
              >
                <p className="type-eyebrow text-accent">On this page</p>
                <ol className="mt-4 space-y-1">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="text-ink-muted hover:text-graphite hover:border-accent block border-l-2 border-transparent py-1.5 pl-3 text-sm leading-snug transition-colors"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </aside>
        </div>
      </Container>

      <ProjectCta
        title="Plan your space"
        description="Share your room, equipment and timeline, and we will recommend a configuration and prepare drawings."
      />

      {related.length > 0 && (
        <Section tone="muted">
          <Container>
            <div className="flex items-end justify-between gap-6">
              <div>
                <Eyebrow>Keep reading</Eyebrow>
                <h2 className="type-h2 mt-3">Related articles</h2>
              </div>
              <Link
                href={routes.posts as never}
                className="motion-link hover:text-accent hidden min-h-11 items-center gap-2 text-sm font-semibold sm:inline-flex"
              >
                View all <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <PostCard post={item} />
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}
    </main>
  );
}
