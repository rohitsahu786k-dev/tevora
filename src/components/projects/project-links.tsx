import Link from "@/components/navigation/page-link";
import { ArrowUpRight } from "lucide-react";
import { routes } from "@/lib/routes";
import { Container, Eyebrow, Section } from "@/components/ui/system";

export function ProjectLinks({
  projects,
}: {
  projects: { slug: string; projectName: string }[];
}) {
  if (!projects.length) return null;
  return (
    <Section tone="white">
      <Container>
        <Eyebrow>Selected projects</Eyebrow>
        <h2 className="type-h2 mt-3 mb-6">Related installations</h2>
        {projects.map((project) => (
          <Link
            key={project.slug}
            href={routes.project(project.slug)}
            className="border-line hover:text-accent flex items-center justify-between gap-4 border-t py-5 last:border-b"
          >
            <h3 className="type-h4">{project.projectName}</h3>
            <ArrowUpRight aria-hidden className="size-5 shrink-0" />
          </Link>
        ))}
      </Container>
    </Section>
  );
}
