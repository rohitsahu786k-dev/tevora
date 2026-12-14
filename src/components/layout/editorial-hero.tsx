import type { ReactNode } from "react";
import { Container, Eyebrow } from "@/components/ui/system";
import { cn } from "@/lib/utils";

type EditorialHeroProps = {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  actions?: ReactNode;
  headingId?: string;
  className?: string;
};

/**
 * Split editorial hero used by top-level content pages.
 * The heading owns the left side while supporting copy and actions sit at the
 * lower right, keeping the page opening spacious and easy to scan.
 */
export function EditorialHero({
  eyebrow,
  title,
  description,
  actions,
  headingId,
  className,
}: EditorialHeroProps) {
  return (
    <section
      className={cn(
        "border-line border-t pt-12 pb-10 md:pt-16 md:pb-12 lg:pt-17",
        className,
      )}
      aria-labelledby={headingId}
    >
      <Container>
        <div className="grid items-end gap-8 lg:grid-cols-[1.35fr_.65fr] lg:gap-16 xl:gap-24">
          <div className="min-w-0">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1
              id={headingId}
              className="mt-6 text-[clamp(3.75rem,8vw,7rem)] leading-[.86] font-semibold tracking-[-.075em] text-balance"
            >
              {title}
            </h1>
          </div>
          <div className="min-w-0 pb-1">
            <div className="type-body-lg text-ink-muted max-w-md">
              {description}
            </div>
            {actions && (
              <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
