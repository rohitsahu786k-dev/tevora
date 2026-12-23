import { Container } from "@/components/ui/system";
import { getWordPressPage } from "@/lib/cms/wordpress";
import { sanitizeWordPressContent } from "@/lib/cms/wordpress-html";

export async function WordPressPageContent({ path }: { path: string }) {
  const page = await getWordPressPage(path).catch(() => null);
  if (typeof page?.content !== "string") return null;
  const html = sanitizeWordPressContent(page.content).trim();
  if (!html) return null;

  return (
    <section className="border-line border-t py-10 md:py-16">
      <Container>
        <div
          className="type-body min-w-0 space-y-4 wrap-anywhere [&_a]:underline [&_img]:h-auto [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </Container>
    </section>
  );
}
