import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { PrimaryButton } from "@/components/ui/button";
import { brandSettings } from "@/config/brand";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { routes } from "@/lib/routes";
export function generateMetadata() {
  return createWordPressMetadata({
    title: `About ${brandSettings.brandName}`,
    description: brandSettings.longDescription,
    path: routes.company,
  });
}
export default function Page() {
  return (
    <PageShell
      eyebrow="Company"
      title={`About ${brandSettings.brandName}`}
      description={brandSettings.longDescription}
    >
      <PrimaryButton asChild arrow>
        <Link href={routes.contact}>Contact ONESPACE</Link>
      </PrimaryButton>
      <WordPressPageContent path={routes.company} />
    </PageShell>
  );
}
