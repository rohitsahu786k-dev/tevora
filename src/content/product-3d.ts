/**
 * Locally hosted 3D models and the studio renders generated from them.
 *
 * Source GLBs live in /public/models (as delivered). The web copies in
 * /public/models/web were optimised with glTF Transform (WebP textures,
 * max 2048 px, mesh quantization) and render identically. The renders in
 * /public/media/products/3d/<model>/ were produced from those web copies.
 *
 * A model shown on a product page is a representative model of the range,
 * labelled with its own name. A model managed in WordPress (product_3d_model)
 * always takes precedence over these local models.
 *
 * To change which product shows which model, edit `productModelSets` below.
 */
import type { ProductHotspot, ProductModel } from "@/lib/products/experience";

export type ModelView = {
  key: "hero" | "front" | "side" | "left" | "rear" | "top";
  label: string;
  /** model-viewer camera orbit that matches the render. */
  orbit: string;
  src: string;
};

export type ShowcaseModel = {
  id: string;
  name: string;
  /** One-line description of what the model shows. */
  kind: string;
  src: string;
  poster: string;
  /** High-resolution, tightly framed studio render for hero use. */
  studio: string;
  views: ModelView[];
  details: { hotspotId: string; src: string }[];
  hotspots: ProductHotspot[];
};

const viewDefs: Omit<ModelView, "src">[] = [
  { key: "hero", label: "Three-quarter", orbit: "30deg 72deg 105%" },
  { key: "front", label: "Front", orbit: "0deg 88deg 100%" },
  { key: "side", label: "Side", orbit: "90deg 82deg 100%" },
  { key: "left", label: "Elevated left", orbit: "-40deg 60deg 100%" },
  { key: "rear", label: "Rear", orbit: "200deg 70deg 100%" },
  { key: "top", label: "Plan", orbit: "0deg 8deg 100%" },
];

const hotspot = (
  id: string,
  order: number,
  title: string,
  description: string,
  position: string,
  normal: string,
): ProductHotspot => ({ id, order, title, description, position, normal });

/* Hotspot copy describes what is visible in the model only. Sizes, ratings
   and equipment are confirmed during project review, never implied here. */
const workstationHotspots = (
  points: Record<"displays" | "rail" | "worktop" | "bay" | "side", string>,
): ProductHotspot[] => [
  hotspot(
    "displays",
    1,
    "Dual-display arm",
    "A central arm holds two displays at the operator's eye line. Display sizes and mounts are confirmed against the project equipment list.",
    points.displays,
    "0 0 1",
  ),
  hotspot(
    "rail",
    2,
    "Rear equipment rail",
    "The rear rail carries the display arm and keeps cabling off the worktop, with a light accent and glazed screen behind it.",
    points.rail,
    "0 0 1",
  ),
  hotspot(
    "worktop",
    3,
    "Solid-surface worktop",
    "A broad, continuous worktop for keyboard, control devices and paperwork. Finish options are selected during specification.",
    points.worktop,
    "0 1 0",
  ),
  hotspot(
    "bay",
    4,
    "Ventilated equipment bay",
    "Perforated front panels close off the equipment housed beneath the worktop while letting it breathe and staying accessible for service.",
    points.bay,
    "0 0 1",
  ),
  hotspot(
    "side",
    5,
    "Sculpted side frame",
    "The side frame carries the worktop and integrates the console's light accents. Lighting colour and control are confirmed per project.",
    points.side,
    "1 0 0",
  ),
];

// Each detail render uses a camera aimed at the corresponding model hotspot.
const detailHotspots: Record<string, string[]> = {
  "huddle-table": ["screen", "modules", "rail"],
  "center-hub": ["display", "controls", "housing"],
  "dynamic-xe": ["displays", "screen", "light"],
};
const consoleDetails = ["displays", "rail", "worktop"];

const model = (
  id: string,
  name: string,
  kind: string,
  hotspots: ProductHotspot[],
): ShowcaseModel => ({
  id,
  name,
  kind,
  src: `/models/web/${id}.glb`,
  poster: `/media/products/3d/${id}/poster.webp`,
  studio: `/media/products/3d/${id}/studio.webp`,
  views: viewDefs.map((view) => ({
    ...view,
    src: `/media/products/3d/${id}/${view.key}.webp`,
  })),
  hotspots,
  details: (detailHotspots[id] ?? consoleDetails).map((hotspotId) => ({
    hotspotId,
    src: `/media/products/3d/${id}/detail-${hotspotId}.webp`,
  })),
});

export const showcaseModels: Record<string, ShowcaseModel> = {
  "xlat-se": model(
    "xlat-se",
    "XLAT SE",
    "Control console with ventilated equipment bay",
    workstationHotspots({
      displays: "-0.254m 1.121m -0.170m",
      rail: "0.611m 0.891m -0.428m",
      worktop: "0.561m 0.749m 0.095m",
      bay: "-0.177m 0.380m -0.075m",
      side: "0.842m 0.414m -0.136m",
    }),
  ),
  "xlat-xe": model(
    "xlat-xe",
    "XLAT XE",
    "Control console with open side frame",
    workstationHotspots({
      displays: "-0.239m 1.126m -0.171m",
      rail: "0.612m 0.902m -0.418m",
      worktop: "0.546m 0.749m 0.056m",
      bay: "-0.162m 0.400m -0.075m",
      side: "0.842m 0.439m -0.122m",
    }),
  ),
  "xlat-ze": model(
    "xlat-ze",
    "XLAT ZE",
    "Control console with angled light-line legs",
    workstationHotspots({
      displays: "-0.244m 0.999m -0.215m",
      rail: "0.588m 0.790m -0.429m",
      worktop: "0.658m 0.750m 0.324m",
      bay: "-0.085m 0.358m 0.014m",
      side: "0.865m 0.413m 0.017m",
    }),
  ),
  "dynamic-xe": model(
    "dynamic-xe",
    "DYNAMIC XE",
    "Operator desk with fabric privacy screen",
    [
      hotspot(
        "displays",
        1,
        "Dual-display arm",
        "A desk-mounted arm holds two displays side by side. Display sizes and mounts are confirmed against the project equipment list.",
        "-0.262m 1.023m -0.077m",
        "0 0 1",
      ),
      hotspot(
        "screen",
        2,
        "Fabric privacy screen",
        "A rounded fabric screen behind the displays frames the operator position and screens the back of the equipment.",
        "0.718m 1.034m -0.464m",
        "0 0 1",
      ),
      hotspot(
        "light",
        3,
        "Task light",
        "An articulated task light is mounted through the worktop for focused work at the desk.",
        "0.742m 0.772m -0.212m",
        "0 0 1",
      ),
      hotspot(
        "worktop",
        4,
        "Curved worktop with light line",
        "The worktop follows a gentle curve with an inset light line. Finish and lighting options are confirmed during specification.",
        "-0.422m 0.737m 0.007m",
        "0 1 0",
      ),
      hotspot(
        "bay",
        5,
        "Equipment shelf",
        "A perforated bay under the worktop holds equipment out of sight and within reach for service.",
        "-0.429m 0.375m 0.056m",
        "0 0 1",
      ),
      hotspot(
        "side",
        6,
        "Textured side panels",
        "Sculpted side panels with a faceted texture and edge light give the desk its signature profile.",
        "0.990m 0.465m -0.020m",
        "1 0 0",
      ),
    ],
  ),
  "center-hub": model(
    "center-hub",
    "CENTER HUB",
    "Touchscreen table on lifting columns",
    [
      hotspot(
        "display",
        1,
        "Integrated touch display",
        "A large display sits flush within the tabletop so a group can gather around shared content.",
        "0.052m 0.875m -0.051m",
        "0 1 0",
      ),
      hotspot(
        "controls",
        2,
        "Tabletop controls",
        "Controls are set into the tabletop surround, within reach of the people at the table.",
        "0.924m 0.880m 0.308m",
        "0 1 0",
      ),
      hotspot(
        "housing",
        3,
        "Equipment housing",
        "The housing beneath the top keeps the display electronics and cabling enclosed.",
        "-0.092m 0.578m 0.146m",
        "0 0 1",
      ),
      hotspot(
        "front",
        4,
        "Branded front panel",
        "A clean front panel closes the base and carries the brand mark.",
        "0.167m 0.411m 0.147m",
        "0 0 1",
      ),
      hotspot(
        "lift",
        5,
        "Lifting columns",
        "Twin columns on broad feet support the table. Height range and drive are confirmed during project review.",
        "0.595m 0.113m 0.061m",
        "0 0 1",
      ),
    ],
  ),
  "huddle-table": {
    ...model(
      "huddle-table",
      "HUDDLE Collaboration Table",
      "Rounded meeting table with an upright display panel",
      [
        hotspot(
          "screen",
          1,
          "Shared display",
          "The screen faces down the length of the table, keeping the presentation visible from either side.",
          "0.014m 1.34m -0.738m",
          "0 0 1",
        ),
        hotspot(
          "camera",
          2,
          "Camera position",
          "The camera sits above the centre of the display, facing the meeting area.",
          "0.014m 1.71m -0.748m",
          "0 0 1",
        ),
        hotspot(
          "surface",
          3,
          "Rounded worktop",
          "The top extends from the display panel and curves around the far end.",
          "0.18m 0.75m 0.55m",
          "0 1 0",
        ),
        hotspot(
          "modules",
          4,
          "Tabletop modules",
          "Five circular modules run down the centre of the worktop, leaving space for laptops and notes on both sides.",
          "0.014m 0.77m -0.16m",
          "0 1 0",
        ),
        hotspot(
          "rail",
          5,
          "Wraparound foot rail",
          "A low metal rail follows the curve of the pedestal beneath the rounded end of the table.",
          "0.014m 0.17m 0.75m",
          "0 0 1",
        ),
      ],
    ),
    poster: "/media/products/huddle-table/hero.webp",
    studio: "/media/products/3d/huddle-table/hero.webp",
  },
};

type ModelSet = { models: string[]; defaults?: Record<string, string> };

/** Which representative models a product family shows, and each product's default. */
export const productModelSets: Record<string, ModelSet> = {
  "technical-workstations": {
    models: ["xlat-se", "xlat-xe", "xlat-ze", "dynamic-xe"],
    defaults: {
      analyst: "xlat-se",
      studio: "dynamic-xe",
      monitor: "xlat-xe",
      techdesk: "xlat-ze",
      "techdesk-pro": "xlat-ze",
    },
  },
  "collaboration-tables": {
    models: ["center-hub"],
  },
};

export const allShowcaseModelIds = Object.keys(showcaseModels);

export type ProductShowcase = {
  models: ShowcaseModel[];
  defaultId: string;
};

export function getProductShowcase(
  product: {
    slug: string;
    family: string;
  },
  scope: "all" | "family" = "all",
): ProductShowcase | null {
  const set = productModelSets[product.family];
  const modelIds =
    product.slug === "huddle-table"
      ? ["huddle-table"]
      : (set?.models ?? (scope === "all" ? allShowcaseModelIds : []));
  const models = modelIds
    .map((id) => showcaseModels[id])
    .filter((item): item is ShowcaseModel => Boolean(item));
  if (!models.length) return null;
  const preferred =
    product.slug === "huddle-table"
      ? product.slug
      : (set?.defaults?.[product.slug] ?? set?.models[0]);
  const defaultId =
    preferred && models.some((item) => item.id === preferred)
      ? preferred
      : models[0]!.id;
  return { models, defaultId };
}

/** Adapts a local model to the viewer's model shape. */
export function toViewerModel(item: ShowcaseModel): ProductModel {
  return {
    src: item.src,
    poster: item.poster,
    alt: `${item.name} 3D model — ${item.kind.toLowerCase()}`,
    autoRotate: true,
    ar: true,
    usdz: null,
    allowDownload: false,
    cameraOrbit: "30deg 72deg 105%",
    defaultView: "3d",
    hotspots: item.hotspots,
  };
}
