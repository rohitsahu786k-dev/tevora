import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { getLegalPage, legalPages } from "@/lib/legal";
import { routes } from "@/lib/routes";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";

type LegalPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return legalPages.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: LegalPageProps) {
  const page = getLegalPage((await params).slug);
  return page
    ? createWordPressMetadata({
        title: page.title,
        description: page.description,
        path: routes.legal(page.slug),
      })
    : {};
}

export default async function LegalPage({ params }: LegalPageProps) {
  const page = getLegalPage((await params).slug);
  if (!page) notFound();

  return (
    <PageShell
      eyebrow="Legal"
      title={page.title}
      description={page.description}
    >
      <WordPressPageContent path={page.slug} />
    </PageShell>
  );
}
