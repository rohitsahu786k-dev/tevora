import { SecondaryButton } from "@/components/ui/button";
import Image from "next/image";
import Link from "@/components/navigation/page-link";
import { ArrowRight } from "lucide-react";
import type { ReactNode, CSSProperties } from "react";
import { cn } from "@/lib/utils";

export const guideGrid =
  "border-line bg-line grid gap-px border sm:grid-cols-2 lg:grid-cols-3";
export type GuideFact = [string, string | undefined];
export function GuideCard({
  image,
  cover,
  group,
  label,
  caption,
  title,
  summary,
  facts,
  href,
  action,
  actions,
  style,
  horizontal,
  children,
}: {
  image?: { src: string; alt: string } | null;
  cover?: boolean;
  group: string;
  label: string;
  caption: string;
  title: string;
  summary: string;
  facts: GuideFact[];
  href: string;
  action: string;
  actions?: ReactNode;
  style?: CSSProperties;
  horizontal?: boolean;
  children?: ReactNode;
}) {
  const visible = facts.filter(([, value]) => value);
  return (
    <article
      className={cn(
        "motion-card group bg-surface text-graphite relative flex h-full min-w-0 flex-col",
        horizontal &&
          "md:grid md:grid-cols-[minmax(0,35%)_1fr] md:items-center",
      )}
    >
      <div
        style={style}
        className="relative aspect-[4/3] overflow-hidden bg-white"
      >
        {image?.src ? (
          <Image
            src={image.src}
            alt={image.alt}
            fill
            draggable={false}
            sizes="(min-width:1024px) 40vw, (min-width:640px) 50vw, 100vw"
            className={cn(
              "transition-transform duration-[var(--duration-slow)] ease-[var(--ease-soft)] group-hover:scale-[1.015] motion-reduce:transition-none",
              cover ? "object-cover" : "bg-white object-contain",
            )}
          />
        ) : (
          <span className="type-product text-ink-muted grid h-full place-items-center p-6 text-center">
            {title}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-6">
        <div className="flex justify-between gap-4">
          <span className="type-series text-accent">{group}</span>
          <span className="type-model text-ink-muted text-right">{label}</span>
        </div>
        <p className="type-caption text-ink-muted mt-10">{caption}</p>
        <h3 className="type-product mt-3">{title}</h3>
        <p className="type-body-sm text-ink-muted mt-4">{summary}</p>
        {visible.length > 0 && (
          <dl className="border-line mt-7 grid gap-4 border-t pt-5 sm:grid-cols-2">
            {visible.map(([term, value]) => (
              <div key={term} className="min-w-0">
                <dt className="type-spec-label text-ink-muted">{term}</dt>
                <dd className="type-body-sm mt-2">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {children}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-7">
          <SecondaryButton asChild>
            <Link
              href={href as never}
              draggable={false}
              aria-label={action + " - " + title}
            >
              {action}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </SecondaryButton>
          {actions && (
            <div className="relative flex flex-wrap gap-2">{actions}</div>
          )}
        </div>
      </div>
    </article>
  );
}
