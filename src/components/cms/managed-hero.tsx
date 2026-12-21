import type { ComponentProps } from "react";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { getPageSettings } from "@/lib/cms/page-settings";

export async function ManagedHero({
  path,
  ...props
}: ComponentProps<typeof InnerPageHero> & { path: string }) {
  const copy = await getPageSettings(path);
  return (
    <InnerPageHero
      {...props}
      eyebrow={copy.eyebrow ?? props.eyebrow}
      title={copy.title ?? props.title}
      description={copy.description ?? props.description}
    />
  );
}
