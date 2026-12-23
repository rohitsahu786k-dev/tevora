import type { Route } from "next";
import Link from "@/components/navigation/page-link";
import { ArrowRight } from "lucide-react";
import { useId, type ReactNode } from "react";
import { PrimaryButton } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { RingPattern } from "./ring-pattern";

/** Splits a plain title so its closing words can be set in the italic accent. */
function splitTitle(title: string, accent?: string) {
  if (accent !== undefined) return { lead: title, accent };
  const words = title.trim().split(/\s+/);
  const count = words.length >= 4 ? 2 : words.length >= 2 ? 1 : 0;
  return {
    lead: words.slice(0, words.length - count).join(" "),
    accent: words.slice(words.length - count).join(" "),
  };
}

/**
 * The single closing call-to-action banner used across the site.
 * Pass `actions` to replace the default primary button (e.g. quote modal,
 * secondary links).
 */
export function ProjectCta({
  title,
  accent,
  description,
  primaryAction = { href: routes.contact, label: "Discuss Your Project" },
  actions,
  id = "project-cta",
  className,
}: {
  title: string;
  /** Italic accent text; defaults to the last word(s) of `title`. */
  accent?: string;
  description?: string;
  primaryAction?: { href: Route; label: string };
  actions?: ReactNode;
  id?: string;
  className?: string;
}) {
  const titleId = useId();
  const { lead, accent: accentText } = splitTitle(title, accent);
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cn(
        "bg-accent-light text-brand-900 relative isolate overflow-hidden",
        className,
      )}
    >
      <RingPattern />
      <div className="site-content flex flex-col items-start gap-7 py-14 md:flex-row md:items-center md:justify-between md:py-[6vw]">
        <div>
          <h2
            id={titleId}
            className="text-[clamp(2.4rem,5vw,6rem)] leading-none font-semibold tracking-[-0.055em]"
          >
            {lead}
            {lead && accentText ? " " : null}
            {accentText && <em className="text-accent">{accentText}</em>}
          </h2>
          {description && (
            <p className="text-brand-800 mt-5 max-w-[48ch] lg:text-lg">
              {description}
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap gap-3 max-md:w-full max-md:flex-col">
          {actions ?? (
            <PrimaryButton
              asChild
              className="shrink-0 max-md:w-full lg:px-7 lg:py-5 lg:text-base"
            >
              <Link href={primaryAction.href}>
                {primaryAction.label} <ArrowRight aria-hidden size={19} />
              </Link>
            </PrimaryButton>
          )}
        </div>
      </div>
    </section>
  );
}
