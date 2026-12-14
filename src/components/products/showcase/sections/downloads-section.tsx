import { Download, FileText } from "lucide-react";
import type { ProductDocument } from "@/lib/products/experience";
import { cn } from "@/lib/utils";
import { Reveal } from "../reveal";
import { sectionKickerClass, sectionTitleClass } from "./types";

/** Renders only real, product-specific documents. */
export function DownloadsSection({
  documents,
}: {
  documents: ProductDocument[];
}) {
  if (!documents.length) return null;

  return (
    <section
      id="resources"
      aria-labelledby="resources-title"
      className="scroll-mt-32 border-t border-black/[0.06] bg-white py-24 text-[#111816] md:py-32"
    >
      <div className="site-content">
        <Reveal className="max-w-2xl">
          <p className={sectionKickerClass}>Technical Documentation</p>
          <h2 id="resources-title" className={cn(sectionTitleClass, "mt-3")}>
            Files for your project team.
          </h2>
        </Reveal>

        <ul
          aria-label="Available downloads"
          className="mt-10 grid gap-3 md:grid-cols-2"
        >
          {documents.map((document) => (
            <li key={document.id}>
              <a
                href={document.href}
                download
                className="group flex items-center gap-4 rounded-2xl border border-black/[0.07] bg-[#f7f8f7] p-4 transition-all hover:border-[#2f7968]/40 hover:bg-white hover:shadow-[0_12px_32px_rgb(17_24_22/0.06)] md:p-5"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-[#2f7968] shadow-xs">
                  <FileText aria-hidden className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-[#111816]">
                    {document.title}
                  </span>
                  <span className="mt-0.5 block font-mono text-xs text-[#68706c]">
                    {document.kindLabel} · {document.format}
                    {document.size ? ` · ${document.size}` : ""}
                  </span>
                </span>
                <span className="grid size-10 place-items-center rounded-full bg-[#111816] text-white transition-colors group-hover:bg-[#2f7968]">
                  <Download aria-hidden className="size-4" />
                  <span className="sr-only">Download</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
