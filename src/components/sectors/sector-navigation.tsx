import { Container } from "@/components/ui/system";

export function SectorNavigation() {
  return (
    <nav aria-label="Sector sections" className="bg-brand-950 text-white">
      <Container className="flex items-center justify-between gap-2 sm:justify-start sm:gap-10">
        {[
          ["spaces", "Spaces"],
          ["products", "Products"],
          ["families", "Families"],
          ["planning", "Planning"],
        ].map(([id, label], i) => (
          <a
            key={id}
            href={`#${id}`}
            className="inline-flex min-h-14 items-center gap-2 text-xs font-medium hover:text-emerald-300 sm:min-h-16 sm:text-sm"
          >
            <span
              aria-hidden
              className="hidden font-mono text-xs text-emerald-300 sm:inline"
            >
              0{i + 1}
            </span>
            {label}
          </a>
        ))}
      </Container>
    </nav>
  );
}
