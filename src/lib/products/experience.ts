/**
 * Normalisation for the optional product-page fields managed in WordPress
 * (3D model, hotspots, documents, related products, CTA image).
 *
 * Everything here is pure and defensive: ACF can return attachment IDs, URL
 * strings or attachment objects depending on field settings, and any field may
 * be missing on existing products. Invalid values are dropped, never thrown.
 */

export interface MediaRecord {
  id: number;
  url: string;
  alt?: string;
  mime?: string;
  size?: number | null;
  title?: string;
}
export type MediaLookup = ReadonlyMap<number, MediaRecord>;

export interface ProductHotspot {
  id: string;
  title: string;
  description: string;
  /** model-viewer `data-position`, metres: "x y z". */
  position: string;
  /** model-viewer `data-normal`: "x y z". */
  normal?: string;
  image?: string;
  imageAlt?: string;
  order: number;
}
export interface ProductModel {
  src: string;
  poster: string | null;
  alt: string;
  autoRotate: boolean;
  ar: boolean;
  usdz: string | null;
  allowDownload: boolean;
  cameraOrbit?: string;
  cameraTarget?: string;
  fieldOfView?: string;
  defaultView: "images" | "3d";
  hotspots: ProductHotspot[];
}
export interface ManagedProductModel {
  id: string;
  name: string;
  kind: string;
  studio: string | null;
  model: ProductModel;
}
export type DocumentKind =
  | "brochure"
  | "datasheet"
  | "catalogue"
  | "cad"
  | "bim"
  | "installation"
  | "certificate"
  | "model"
  | "other";
export interface ProductDocument {
  id: string;
  title: string;
  kind: DocumentKind;
  kindLabel: string;
  format: string;
  href: string;
  size: string | null;
}
export interface ProductExperience {
  model: ProductModel | null;
  models: ManagedProductModel[];
  documents: ProductDocument[];
  relatedSlugs: string[];
  ctaImage: { src: string; alt: string } | null;
}

export const emptyExperience: ProductExperience = {
  model: null,
  models: [],
  documents: [],
  relatedSlugs: [],
  ctaImage: null,
};

/** Normalises the optional multi-model repeater while keeping legacy fields valid. */
export function normalizeModelCollection(
  rows: unknown,
  media: MediaLookup,
  origin: string,
  fallbackName: string,
): ManagedProductModel[] {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((value, index): ManagedProductModel[] => {
    if (!isRow(value)) return [];
    const name = text(value.model_name) || `${fallbackName} ${index + 1}`;
    const id =
      text(value.model_key)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-|-$/g, "") || `backend-model-${index + 1}`;
    const model = normalizeModel(
      {
        enable_3d_viewer: value.model_enabled ?? true,
        product_3d_model: value.model_file,
        product_3d_poster: value.model_poster,
        product_3d_alt_text: value.model_alt,
        product_usdz_model: value.model_usdz,
        model_auto_rotate: value.model_auto_rotate,
        enable_ar: value.model_enable_ar,
        allow_model_download: value.model_allow_download,
        model_camera_orbit: value.model_camera_orbit,
        model_camera_target: value.model_camera_target,
        model_field_of_view: value.model_field_of_view,
        default_gallery_view: "3d",
        model_hotspots: value.model_hotspots,
      },
      media,
      origin,
      name,
    );
    if (!model) return [];
    return [
      {
        id,
        name,
        kind: text(value.model_kind) || "Backend-managed 3D model",
        studio: model.poster,
        model,
      },
    ];
  });
}

type Row = Record<string, unknown>;
const isRow = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";
const truthy = (value: unknown) =>
  value === true || value === 1 || value === "1" || value === "true";

/** An ACF file/image value as an attachment ID or a URL, whichever is present. */
export function fileReference(value: unknown): { id?: number; url?: string } {
  if (typeof value === "number" && value > 0) return { id: value };
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\d+$/.test(trimmed)) return { id: Number(trimmed) };
    return trimmed ? { url: trimmed } : {};
  }
  if (isRow(value)) {
    const id = value.ID ?? value.id;
    const numeric = typeof id === "number" ? id : Number(id);
    return {
      id: Number.isInteger(numeric) && numeric > 0 ? numeric : undefined,
      url: text(value.url) || undefined,
    };
  }
  return {};
}

/** Attachment IDs found in raw ACF values, for one batched media request. */
export function collectMediaIds(...values: unknown[]): number[] {
  const ids = new Set<number>();
  const visit = (value: unknown) => {
    const { id } = fileReference(value);
    if (id) ids.add(id);
  };
  values.forEach(visit);
  return [...ids];
}

export function resolveFile(
  value: unknown,
  media: MediaLookup,
): MediaRecord | null {
  const { id, url } = fileReference(value);
  const record = id ? media.get(id) : undefined;
  if (record) return record;
  return url ? { id: id ?? 0, url } : null;
}

const uploadsPrefix = "/wp-content/uploads/";
/**
 * Models are served from the site's own origin (`/model-assets/...`, proxied to
 * WordPress by a rewrite) so the browser never needs cross-origin access to the
 * uploads folder, and AR viewers receive a stable HTTPS URL.
 */
export function modelAssetPath(
  url: string,
  origin: string,
  extension: "glb" | "usdz",
): string | null {
  try {
    const parsed = new URL(url, origin);
    if (parsed.origin !== origin) return null;
    if (parsed.username || parsed.password) return null;
    if (!parsed.pathname.startsWith(uploadsPrefix)) return null;
    if (!parsed.pathname.toLowerCase().endsWith(`.${extension}`)) return null;
    if (parsed.pathname.includes("..")) return null;
    return `/model-assets/${parsed.pathname.slice(uploadsPrefix.length)}`;
  } catch {
    return null;
  }
}

const angle = "-?\\d+(?:\\.\\d+)?(?:deg|rad)?";
const distance = "(?:auto|-?\\d+(?:\\.\\d+)?(?:m|cm|mm|%)?)";
const orbitPattern = new RegExp(
  `^(?:auto|${angle})\\s+(?:auto|${angle})\\s+(?:auto|${distance})$`,
);
const targetPattern = new RegExp(
  `^(?:auto|${distance})\\s+(?:auto|${distance})\\s+(?:auto|${distance})$`,
);
const fovPattern = /^(?:auto|\d+(?:\.\d+)?(?:deg|rad)?)$/;

export const isCameraOrbit = (value: string) => orbitPattern.test(value);
export const isCameraTarget = (value: string) => targetPattern.test(value);
export const isFieldOfView = (value: string) => fovPattern.test(value);

const vector = /^-?\d+(?:\.\d+)?m?(?:\s+-?\d+(?:\.\d+)?m?){2}$/;
export const isVector3 = (value: string) => vector.test(value.trim());

export function normalizeHotspots(
  rows: unknown,
  media: MediaLookup,
): ProductHotspot[] {
  if (!Array.isArray(rows)) return [];
  return rows
    .flatMap((row, index): ProductHotspot[] => {
      if (!isRow(row)) return [];
      if (row.visible !== undefined && !truthy(row.visible)) return [];
      const title = text(row.title);
      const position = text(row.position);
      const normal = text(row.normal);
      if (!title || !isVector3(position)) return [];
      const image = resolveFile(row.image, media);
      const order = Number(row.order);
      return [
        {
          id: `hotspot-${index}`,
          title,
          description: text(row.description),
          position,
          normal: normal && isVector3(normal) ? normal : undefined,
          image: image?.url,
          imageAlt: image?.alt,
          order: Number.isFinite(order) ? order : index,
        },
      ];
    })
    .sort((a, b) => a.order - b.order);
}

const modelMimeTypes = new Set([
  "model/gltf-binary",
  "application/octet-stream",
]);

export function normalizeModel(
  acf: Row,
  media: MediaLookup,
  origin: string,
  fallbackAlt: string,
): ProductModel | null {
  // The switch is optional: a valid model enables the viewer unless an
  // administrator has explicitly switched it off.
  if (acf.enable_3d_viewer !== undefined && !truthy(acf.enable_3d_viewer))
    return null;
  const file = resolveFile(acf.product_3d_model, media);
  if (!file) return null;
  if (file.mime && !modelMimeTypes.has(file.mime)) return null;
  const src = modelAssetPath(file.url, origin, "glb");
  if (!src) return null;

  const usdzFile = resolveFile(acf.product_usdz_model, media);
  const usdz = usdzFile ? modelAssetPath(usdzFile.url, origin, "usdz") : null;
  const poster = resolveFile(acf.product_3d_poster, media);
  const orbit = text(acf.model_camera_orbit);
  const target = text(acf.model_camera_target);
  const fov = text(acf.model_field_of_view);
  return {
    src,
    poster: poster?.url ?? null,
    alt:
      text(acf.product_3d_alt_text) || `${fallbackAlt} — interactive 3D model`,
    autoRotate: truthy(acf.model_auto_rotate),
    ar: truthy(acf.enable_ar),
    usdz,
    allowDownload: truthy(acf.allow_model_download),
    cameraOrbit: orbit && isCameraOrbit(orbit) ? orbit : undefined,
    cameraTarget: target && isCameraTarget(target) ? target : undefined,
    fieldOfView: fov && isFieldOfView(fov) ? fov : undefined,
    defaultView: text(acf.default_gallery_view) === "3d" ? "3d" : "images",
    hotspots: normalizeHotspots(acf.model_hotspots, media),
  };
}

export function formatFileSize(bytes?: number | null) {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

const kindLabels: Record<DocumentKind, string> = {
  brochure: "Product brochure",
  datasheet: "Technical datasheet",
  catalogue: "Product catalogue",
  cad: "CAD drawing",
  bim: "BIM file",
  installation: "Installation guide",
  certificate: "Certificate",
  model: "3D model",
  other: "Document",
};

export function documentKindLabel(kind: DocumentKind) {
  return kindLabels[kind];
}
const kindMatchers: [DocumentKind, RegExp][] = [
  ["brochure", /brochure/i],
  ["datasheet", /data\s?-?sheet|technical data/i],
  ["catalogue", /catalogue|catalog/i],
  ["bim", /\bbim\b|revit|\.rfa|\.ifc/i],
  ["cad", /\bcad\b|drawing|\.dwg|\.dxf|\bstep\b|\.stp/i],
  ["installation", /install|assembly|care guide|manual/i],
  ["certificate", /certif|declaration|test report/i],
  ["model", /3d model|\.glb|\.usdz/i],
];

export function classifyDocument(...hints: string[]): DocumentKind {
  const haystack = hints.join(" ");
  return (
    kindMatchers.find(([, pattern]) => pattern.test(haystack))?.[0] ?? "other"
  );
}

const knownKinds = new Set<string>(Object.keys(kindLabels));

/**
 * `downloads` is an existing repeater whose sub-field names are not under this
 * repository's control, so common names are accepted for each property.
 * Rows without a working file are dropped: no placeholder download buttons.
 */
export function normalizeDocuments(
  rows: unknown,
  media: MediaLookup,
  origin: string,
  options: { allowModel: boolean },
): ProductDocument[] {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((row, index): ProductDocument[] => {
    if (!isRow(row)) return [];
    const access = text(row.access_level ?? row.access);
    if (access && access !== "public") return [];
    const file = resolveFile(
      row.file ?? row.document ?? row.attachment ?? row.url,
      media,
    );
    if (!file) return [];
    let href: URL;
    try {
      href = new URL(file.url, origin);
    } catch {
      return [];
    }
    if (href.origin !== origin || !href.pathname.startsWith(uploadsPrefix))
      return [];
    const extension = href.pathname.split(".").pop()?.toLowerCase() ?? "";
    if (["glb", "usdz"].includes(extension) && !options.allowModel) return [];
    const title =
      text(row.title ?? row.name ?? row.label) ||
      file.title ||
      decodeURIComponent(href.pathname.split("/").pop() ?? "").replace(
        /\.[^.]+$/,
        "",
      );
    if (!title) return [];
    const declared = text(
      row.file_type ?? row.type ?? row.category,
    ).toLowerCase();
    const kind = knownKinds.has(declared)
      ? (declared as DocumentKind)
      : classifyDocument(declared, title, href.pathname);
    return [
      {
        id: `document-${index}`,
        title,
        kind,
        kindLabel: kindLabels[kind],
        format: (
          text(row.file_format ?? row.format) || extension
        ).toUpperCase(),
        href: href.href,
        size: formatFileSize(file.size),
      },
    ];
  });
}

/** Related product references: IDs, slugs or post objects, in any mix. */
export function normalizeRelated(
  value: unknown,
  slugById: ReadonlyMap<number, string>,
  currentSlug: string,
): string[] {
  const list = Array.isArray(value) ? value : [];
  const slugs = list.flatMap((item): string[] => {
    if (isRow(item)) {
      const direct = text(item.post_name ?? item.slug ?? item.value);
      if (direct) return [direct];
      const { id } = fileReference(item);
      const slug = id ? slugById.get(id) : undefined;
      return slug ? [slug] : [];
    }
    const { id, url } = fileReference(item);
    if (id) {
      const slug = slugById.get(id);
      return slug ? [slug] : [];
    }
    return url ? [url] : [];
  });
  return [...new Set(slugs)].filter((slug) => slug !== currentSlug);
}
