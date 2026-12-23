import Link from "@/components/navigation/page-link";
import { ArrowUpRight, Download } from "lucide-react";

import { routes } from "@/lib/routes";
export const huddleSpecs = [
  [
    "Worktop",
    "Rounded end with a central strip",
    "Chair positions and space for laptops",
  ],
  [
    "Display panel",
    "Screen at the head of the table",
    "Screen size, weight and mounting pattern",
  ],
  [
    "Video",
    "Camera above the screen",
    "Camera coverage and microphone placement",
  ],
  [
    "Connections",
    "Five module positions shown",
    "Power sockets and data ports required",
  ],
  [
    "Base",
    "Pedestal with a curved foot rail",
    "Floor outlet position and legroom",
  ],
];
export function ProductSpecs({
  name,
  specifications,
  id = "specs",
  eyebrow = "Specifications",
  title,
  description,
  note,
  columns = ["Part", "Details", "Confirm before ordering"],
  link = { href: routes.designSupport, label: "Get design support" },
}: {
  name: string;
  specifications: string[][];
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  note?: string;
  columns?: string[];
  link?: { href: string; label: string } | null;
}) {
  const titleId = `${id}-title`;
  const lastColumn = columns.length - 1;
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className="site-content border-line grid scroll-mt-24 gap-8 border-t py-12 lg:grid-cols-[1fr_2fr] lg:py-16"
    >
      <div>
        <p className="type-eyebrow text-accent">{eyebrow}</p>
        <h2 id={titleId} className="type-h3 mt-3">
          {title ?? `${name} at a glance`}
        </h2>
        <p className="text-ink-muted mt-4 max-w-[42ch]">
          {description ??
            `Ask for a dimensioned drawing of ${name} to check the fit with your room and equipment before ordering.`}
        </p>
        {note && (
          <p className="text-ink-muted mt-3 max-w-[42ch] text-sm">{note}</p>
        )}
        {link && (
          <Link
            href={link.href as never}
            className="text-accent mt-5 inline-flex items-center gap-2 font-semibold hover:underline"
          >
            {link.label} <ArrowUpRight size={18} aria-hidden />
          </Link>
        )}
      </div>
      <table className="w-full text-left text-xs sm:text-base">
        <caption className="sr-only">
          {name} details and ordering checks
        </caption>
        <thead className="text-brand-800">
          <tr>
            {columns.map((label) => (
              <th key={label} scope="col" className="pr-3 pb-3 font-medium">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {specifications.map(([first, ...rest], rowIndex) => (
            <tr key={`${first}-${rowIndex}`} className="border-line border-t">
              <th
                scope="row"
                className="text-brand-900 w-[25%] py-4 pr-2 align-top wrap-anywhere"
              >
                {first}
              </th>
              {rest.map((cell, i) => (
                <td
                  key={i}
                  className={
                    i + 1 === lastColumn
                      ? "text-ink-muted py-4 align-top"
                      : "w-[32%] py-4 pr-3 align-top wrap-anywhere"
                  }
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
export function ProjectDownloads({
  name,
  files,
}: {
  name: string;
  files: string[][];
}) {
  return (
    <section
      id="resources"
      aria-labelledby="planning-title"
      className="bg-accent-light/40 scroll-mt-24"
    >
      <div className="site-content grid items-center gap-8 py-14 md:grid-cols-2 lg:py-20">
        <div>
          <p className="type-eyebrow text-accent">Downloads</p>
          <h2 id="planning-title" className="type-h3 mt-3">
            Plan your {name} installation
          </h2>
          <Link
            className="text-accent mt-4 inline-flex items-center gap-2 font-medium hover:underline"
            href={routes.resources}
          >
            Browse the resource library <ArrowUpRight size={18} aria-hidden />
          </Link>
        </div>
        <div className="grid gap-3">
          {files.map(([label, file, format]) => (
            <a
              key={file}
              download
              href={file}
              className="text-brand-900 hover:text-accent flex items-center gap-4 rounded-xl bg-white p-5 font-semibold md:p-6"
            >
              <span className="text-accent shrink-0 font-mono text-xs">
                {format}
              </span>
              {label}
              <Download aria-hidden size={20} className="ml-auto shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
