import type { PageMetadataInput } from "./metadata";

const topics: Record<string, [string, string[]]> = {
  "/": [
    "Technology Furniture for Education & Workplaces | ONESPACE",
    ["technology furniture", "AV furniture", "presentation stations"],
  ],
  "/products": [
    "AV Furniture & Technology Furniture Products",
    ["AV equipment furniture", "mobile AV carts", "display stands"],
  ],
  "/accessories": [
    "AV Furniture Accessories & Mounting Solutions",
    ["display mounts", "camera mounts", "cable management"],
  ],
  "/spaces": [
    "AV Furniture by Room Type",
    [
      "classroom furniture",
      "conference room furniture",
      "control room consoles",
    ],
  ],
  "/sectors": [
    "Technology Furniture by Industry",
    [
      "education furniture",
      "corporate AV furniture",
      "public information kiosks",
    ],
  ],
  "/projects": [
    "Technology Furniture Projects",
    ["AV installations", "technology furniture projects"],
  ],
  "/resources": [
    "AV Furniture CAD Drawings, BIM Files & Brochures",
    ["AV furniture CAD", "Revit families", "BIM objects"],
  ],
  "/posts": [
    "AV Furniture Insights & Planning Guides",
    ["AV planning", "technology furniture guides"],
  ],
  "/partners": [
    "AV Furniture Partner Network",
    ["AV integrator partnerships", "furniture dealers"],
  ],
  "/design-support": [
    "AV Furniture Design & Specification Support",
    ["AV design support", "furniture specification"],
  ],
  "/contact": [
    "Contact Our Technology Furniture Team",
    ["AV furniture enquiries", "project quotes"],
  ],
  "/company": [
    "About ONESPACE Technology Furniture",
    ["technology furniture design", "ONESPACE"],
  ],
};

export function searchDefaults(input: PageMetadataInput): PageMetadataInput {
  const path = input.path ?? "/";
  const topic = topics[path];
  if (topic)
    return {
      ...input,
      title: topic[0],
      keywords: topic[1],
      description:
        path === "/"
          ? "Explore ONESPACE AV furniture for classrooms, meeting rooms and control rooms. Compare lecterns, mobile AV carts, display stands and collaboration tables."
          : input.description,
    };
  const name = input.title?.trim();
  if (!name) return input;
  const group = path.split("/")[1];
  const title =
    group === "spaces"
      ? name + " AV Furniture"
      : group === "sectors"
        ? name + " Technology Furniture"
        : group === "accessories"
          ? name + " for AV Furniture"
          : name;
  return {
    ...input,
    title,
    keywords:
      input.keywords ??
      (["legal", "saved"].includes(group)
        ? undefined
        : [name, title === name ? "technology furniture" : title]),
  };
}
