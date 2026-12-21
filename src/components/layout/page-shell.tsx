import type { ReactNode } from "react";
import { InnerPageHero } from "./inner-page-hero";

function mutedSecondTitleLine(title: string): ReactNode {
  if (title.length < 18) return title;

  const words = title.split(" ");
  const midpoint = title.length / 2;
  let splitAt = 1;
  let closestDistance = Number.POSITIVE_INFINITY;

  for (let index = 1; index < words.length; index += 1) {
    const lineLength = words.slice(0, index).join(" ").length;
    const distance = Math.abs(lineLength - midpoint);
    if (distance < closestDistance) {
      splitAt = index;
      closestDistance = distance;
    }
  }

  return (
    <>
      {words.slice(0, splitAt).join(" ")}
      <br />
      <span className="text-ink-muted">{words.slice(splitAt).join(" ")}</span>
    </>
  );
}

export function PageShell({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <main id="main-content" tabIndex={-1} className="min-h-[65vh] outline-none">
      <InnerPageHero
        layout="editorial"
        eyebrow={eyebrow}
        title={mutedSecondTitleLine(title)}
        description={description}
        actions={actions}
      />
      {children && (
        <div className="site-content pb-16 md:pb-24">{children}</div>
      )}
    </main>
  );
}
