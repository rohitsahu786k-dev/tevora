import Image from "next/image";
import Link from "@/components/navigation/page-link";
import { ArrowUpRight } from "lucide-react";
import { formatPostDate, stripHtml } from "@/lib/cms/post-format";
import { wordpressMediaUrl, type WordPressPost } from "@/lib/cms/wordpress";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

export function PostCard({
  post,
  priority = false,
  className,
}: {
  post: WordPressPost;
  priority?: boolean;
  className?: string;
}) {
  const image = post.featuredImage?.node;
  const src = wordpressMediaUrl(image?.sourceUrl);
  const category = post.categories.nodes[0];
  const excerpt = stripHtml(post.excerpt);

  return (
    <article
      className={cn(
        "group border-line bg-surface hover:border-brand-900 relative flex h-full flex-col border transition-colors duration-300",
        className,
      )}
    >
      {src && (
        <div className="bg-surface-muted relative aspect-[16/10] overflow-hidden">
          {src ? (
            <Image
              src={src}
              alt={image?.altText ?? ""}
              fill
              unoptimized
              priority={priority}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : null}
          {category && (
            <span className="type-eyebrow bg-brand-950 absolute top-0 left-0 px-3 py-2 text-white">
              {category.name}
            </span>
          )}
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <time
          dateTime={post.date}
          className="type-model text-ink-muted uppercase"
        >
          {formatPostDate(post.date)}
        </time>
        <h2 className="type-h4 mt-3 text-balance">
          <Link
            href={routes.post(post.slug) as never}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {post.title}
          </Link>
        </h2>
        {excerpt && (
          <p className="type-body-sm text-ink-muted mt-3 line-clamp-3">
            {excerpt}
          </p>
        )}
        <span className="text-graphite group-hover:text-accent mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold transition-colors">
          Read article
          <ArrowUpRight
            aria-hidden
            className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </div>
      <span
        aria-hidden
        className="bg-accent absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
      />
    </article>
  );
}
