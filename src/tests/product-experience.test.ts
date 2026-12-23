import { describe, expect, it } from "vitest";
import {
  classifyDocument,
  collectMediaIds,
  fileReference,
  formatFileSize,
  isCameraOrbit,
  isCameraTarget,
  isFieldOfView,
  isVector3,
  modelAssetPath,
  normalizeDocuments,
  normalizeHotspots,
  normalizeModel,
  normalizeModelCollection,
  normalizeRelated,
  type MediaLookup,
  type MediaRecord,
} from "@/lib/products/experience";

const origin = "https://onespaceadmin.onepws.com";
const uploads = `${origin}/wp-content/uploads`;
const record = (id: number, path: string, extra: Partial<MediaRecord> = {}) =>
  [id, { id, url: `${uploads}/${path}`, ...extra }] as const;
const media: MediaLookup = new Map([
  record(1, "2026/05/mediawall.glb", { mime: "model/gltf-binary" }),
  record(2, "2026/05/poster.webp", { alt: "Poster" }),
  record(3, "2026/05/mediawall.usdz"),
  record(4, "2026/05/brochure.pdf", { size: 2_621_440, title: "Brochure" }),
  record(5, "2026/05/notes.txt", { mime: "text/plain" }),
  record(6, "2026/05/model-download.glb"),
]);

describe("attachment references", () => {
  it("accepts IDs, numeric strings, URLs and attachment objects", () => {
    expect(fileReference(12)).toEqual({ id: 12 });
    expect(fileReference("12")).toEqual({ id: 12 });
    expect(fileReference("https://x.test/a.glb")).toEqual({
      url: "https://x.test/a.glb",
    });
    expect(fileReference({ ID: 7, url: "https://x.test/a.glb" })).toEqual({
      id: 7,
      url: "https://x.test/a.glb",
    });
    for (const empty of [null, undefined, false, "", 0, -3, []])
      expect(fileReference(empty)).toEqual({});
  });
  it("collects unique attachment IDs for one media request", () => {
    expect(
      collectMediaIds(1, "1", { id: 2 }, null, "https://x.test/a"),
    ).toEqual([1, 2]);
  });
});

describe("model asset paths", () => {
  it("maps WordPress uploads to the same-origin proxy path", () => {
    expect(modelAssetPath(`${uploads}/2026/05/a.glb`, origin, "glb")).toBe(
      "/model-assets/2026/05/a.glb",
    );
    expect(modelAssetPath(`${uploads}/a.USDZ`, origin, "usdz")).toBe(
      "/model-assets/a.USDZ",
    );
  });
  it("rejects other origins, folders, extensions and credentials", () => {
    for (const url of [
      "https://evil.example/wp-content/uploads/a.glb",
      `${origin}/wp-content/plugins/a.glb`,
      `${origin}/wp-content/uploads/a.png`,
      `https://user:pw@onespaceadmin.onepws.com/wp-content/uploads/a.glb`,
      "not a url",
    ])
      expect(modelAssetPath(url, origin, "glb")).toBeNull();
    expect(modelAssetPath(`${uploads}/a.glb`, origin, "usdz")).toBeNull();
  });
});

describe("camera settings", () => {
  it("accepts valid model-viewer values", () => {
    expect(isCameraOrbit("0deg 75deg 105%")).toBe(true);
    expect(isCameraOrbit("auto auto auto")).toBe(true);
    expect(isCameraOrbit("-30deg 80deg 2.5m")).toBe(true);
    expect(isCameraTarget("0m 1m 0m")).toBe(true);
    expect(isCameraTarget("auto auto auto")).toBe(true);
    expect(isFieldOfView("30deg")).toBe(true);
    expect(isFieldOfView("auto")).toBe(true);
  });
  it("rejects injection and malformed values", () => {
    expect(isCameraOrbit('0deg 75deg 2m" onload="x')).toBe(false);
    expect(isCameraOrbit("0deg 75deg")).toBe(false);
    expect(isCameraTarget("javascript:alert(1)")).toBe(false);
    expect(isFieldOfView("wide")).toBe(false);
    expect(isVector3("1 2")).toBe(false);
    expect(isVector3("0.5m 1m -0.25m")).toBe(true);
  });
});

describe("backend model collections", () => {
  it("normalizes every valid repeater row and drops invalid models", () => {
    const models = normalizeModelCollection(
      [
        {
          model_key: "xlat-se",
          model_name: "XLAT SE",
          model_kind: "Control console",
          model_file: 1,
          model_poster: 2,
          model_auto_rotate: true,
          model_allow_download: true,
        },
        { model_key: "missing", model_name: "Missing file" },
      ],
      media,
      origin,
      "Product",
    );
    expect(models).toHaveLength(1);
    expect(models[0]).toMatchObject({
      id: "xlat-se",
      name: "XLAT SE",
      kind: "Control console",
      studio: `${uploads}/2026/05/poster.webp`,
      model: { allowDownload: true, autoRotate: true },
    });
  });
});

describe("hotspots", () => {
  it("keeps valid visible hotspots in display order and drops invalid ones", () => {
    const hotspots = normalizeHotspots(
      [
        { title: "Second", position: "1m 0m 0m", order: 2 },
        { title: "First", position: "0m 1m 0m", normal: "0 1 0", order: 1 },
        { title: "Hidden", position: "0 0 0", visible: false },
        { title: "Bad position", position: "left" },
        { title: "", position: "0 0 0" },
        { title: "Bad normal", position: "0 0 1", normal: "up", order: 3 },
        "garbage",
      ],
      media,
    );
    expect(hotspots.map((item) => item.title)).toEqual([
      "First",
      "Second",
      "Bad normal",
    ]);
    expect(hotspots[0]?.normal).toBe("0 1 0");
    expect(hotspots[2]?.normal).toBeUndefined();
  });
  it("tolerates a missing repeater", () => {
    expect(normalizeHotspots(null, media)).toEqual([]);
    expect(normalizeHotspots(undefined, media)).toEqual([]);
  });
});

describe("3D model settings", () => {
  const base = { product_3d_model: 1 };
  it("builds a model from an attachment ID with safe defaults", () => {
    const model = normalizeModel(base, media, origin, "MEDIAWALL");
    expect(model).toMatchObject({
      src: "/model-assets/2026/05/mediawall.glb",
      poster: null,
      autoRotate: false,
      ar: false,
      usdz: null,
      allowDownload: false,
      defaultView: "images",
      hotspots: [],
    });
    expect(model?.alt).toContain("MEDIAWALL");
  });
  it("reads poster, AR, USDZ, camera and gallery settings", () => {
    const model = normalizeModel(
      {
        ...base,
        product_3d_poster: 2,
        product_usdz_model: 3,
        enable_ar: true,
        model_auto_rotate: "1",
        allow_model_download: true,
        default_gallery_view: "3d",
        model_camera_orbit: "20deg 70deg 3m",
        model_camera_target: "auto auto auto",
        model_field_of_view: "35deg",
        product_3d_alt_text: "Wall in an operations room",
      },
      media,
      origin,
      "MEDIAWALL",
    );
    expect(model).toMatchObject({
      poster: `${uploads}/2026/05/poster.webp`,
      usdz: "/model-assets/2026/05/mediawall.usdz",
      ar: true,
      autoRotate: true,
      allowDownload: true,
      defaultView: "3d",
      cameraOrbit: "20deg 70deg 3m",
      fieldOfView: "35deg",
      alt: "Wall in an operations room",
    });
  });
  it("drops unsafe camera values instead of passing them to the viewer", () => {
    const model = normalizeModel(
      {
        ...base,
        model_camera_orbit: 'x" onerror="y',
        model_field_of_view: "??",
      },
      media,
      origin,
      "P",
    );
    expect(model?.cameraOrbit).toBeUndefined();
    expect(model?.fieldOfView).toBeUndefined();
  });
  it("returns null when disabled, missing, wrong type or wrong origin", () => {
    expect(
      normalizeModel({ ...base, enable_3d_viewer: false }, media, origin, "P"),
    ).toBeNull();
    expect(normalizeModel({}, media, origin, "P")).toBeNull();
    expect(
      normalizeModel({ product_3d_model: 99 }, media, origin, "P"),
    ).toBeNull();
    expect(
      normalizeModel(
        { product_3d_model: "https://evil.example/wp-content/uploads/a.glb" },
        media,
        origin,
        "P",
      ),
    ).toBeNull();
    // A .glb extension is not enough: the stored MIME type must be a model.
    expect(
      normalizeModel(
        { product_3d_model: 4 },
        new Map([record(4, "a.glb", { mime: "text/html" })]),
        origin,
        "P",
      ),
    ).toBeNull();
  });
  it("treats the viewer switch as optional but honours an explicit off", () => {
    expect(
      normalizeModel({ ...base, enable_3d_viewer: true }, media, origin, "P"),
    ).not.toBeNull();
    expect(
      normalizeModel({ ...base, enable_3d_viewer: "0" }, media, origin, "P"),
    ).toBeNull();
  });
});

describe("documents", () => {
  const rows = [
    { title: "Mediawall brochure", file: 4 },
    { name: "Datasheet", document: `${uploads}/2026/05/data-sheet.pdf` },
    { title: "Gated", file: 4, access_level: "registered" },
    { title: "No file" },
    {
      title: "Other origin",
      file: "https://evil.example/wp-content/uploads/a.pdf",
    },
    { title: "Model", file: 6 },
  ];
  it("lists only working public files with type, format and size", () => {
    const documents = normalizeDocuments(rows, media, origin, {
      allowModel: false,
    });
    expect(documents.map((item) => item.title)).toEqual([
      "Mediawall brochure",
      "Datasheet",
    ]);
    expect(documents[0]).toMatchObject({
      kind: "brochure",
      kindLabel: "Product brochure",
      format: "PDF",
      size: "2.5 MB",
    });
    expect(documents[1]?.kind).toBe("datasheet");
    expect(documents[1]?.size).toBeNull();
  });
  it("only offers 3D model files when downloads are explicitly allowed", () => {
    expect(
      normalizeDocuments(rows, media, origin, { allowModel: true }).map(
        (item) => item.title,
      ),
    ).toContain("Model");
  });
  it("returns nothing for an empty or missing repeater", () => {
    expect(
      normalizeDocuments(null, media, origin, { allowModel: false }),
    ).toEqual([]);
    expect(
      normalizeDocuments([], media, origin, { allowModel: false }),
    ).toEqual([]);
  });
  it("classifies document types", () => {
    expect(classifyDocument("Installation guide")).toBe("installation");
    expect(classifyDocument("Revit family")).toBe("bim");
    expect(classifyDocument("2D drawings DWG")).toBe("cad");
    expect(classifyDocument("Declaration of conformity")).toBe("certificate");
    expect(classifyDocument("Something else")).toBe("other");
  });
  it("formats file sizes only when the size is reliable", () => {
    expect(formatFileSize(null)).toBeNull();
    expect(formatFileSize(0)).toBeNull();
    expect(formatFileSize(512)).toBe("1 KB");
    expect(formatFileSize(300 * 1024)).toBe("300 KB");
    expect(formatFileSize(20 * 1024 * 1024)).toBe("20 MB");
  });
});

describe("related products", () => {
  const ids = new Map([
    [10, "mediawall"],
    [11, "focus"],
    [12, "shift"],
  ]);
  it("resolves IDs, slugs and objects, without duplicates or the product itself", () => {
    expect(
      normalizeRelated(
        [11, "12", { ID: 10 }, { post_name: "focus" }, "boundary", 99],
        ids,
        "mediawall",
      ),
    ).toEqual(["focus", "shift", "boundary"]);
  });
  it("tolerates a missing field", () => {
    expect(normalizeRelated(null, ids, "mediawall")).toEqual([]);
  });
});
