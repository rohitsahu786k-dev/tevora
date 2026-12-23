import type {
  AspectRatioName,
  ImageFormat,
  MediaAsset,
  MediaCategory,
  ModelFormat,
  VideoFormat,
} from "@/types/media";

import renderViews from "./product-render-views.json";

export const aspectRatios: Record<
  AspectRatioName,
  { width: number; height: number; ratio: number }
> = {
  "room-scene": { width: 8, height: 5, ratio: 8 / 5 },
  "landscape-product": { width: 5, height: 4, ratio: 5 / 4 },
  "portrait-product": { width: 2, height: 3, ratio: 2 / 3 },
  "near-square-product": { width: 1235, height: 1274, ratio: 1235 / 1274 },
  "homepage-hero": { width: 16, height: 9, ratio: 16 / 9 },
  "product-family-hero": { width: 16, height: 9, ratio: 16 / 9 },
  "product-hero": { width: 4, height: 3, ratio: 4 / 3 },
  "product-tile": { width: 4, height: 3, ratio: 4 / 3 },
  "editorial-feature": { width: 3, height: 2, ratio: 3 / 2 },
  "portrait-story": { width: 4, height: 5, ratio: 4 / 5 },
  "finish-swatch": { width: 1, height: 1, ratio: 1 },
  "mobile-hero": { width: 4, height: 5, ratio: 4 / 5 },
};
function studioRatio(width: number, height: number): AspectRatioName {
  const formats: Record<string, AspectRatioName> = {
    "1536x1024": "editorial-feature",
    "1402x1122": "landscape-product",
    "1395x1127": "landscape-product",
    "1122x1402": "portrait-story",
    "1024x1536": "portrait-product",
    "1254x1254": "finish-swatch",
    "1235x1274": "near-square-product",
  };
  return formats[`${width}x${height}`] ?? "product-tile";
}
export const mediaCategories: MediaCategory[] = [
  "product-cutout",
  "product-hero",
  "product-detail",
  "product-environment",
  "product-family-hero",
  "space-hero",
  "sector-hero",
  "project-media",
  "finish-swatch",
  "technical-diagram",
  "video",
  "360-sequence",
  "3d-poster",
];
export const supportedMediaFormats: {
  images: ImageFormat[];
  video: VideoFormat[];
  models: ModelFormat[];
} = {
  images: ["png", "jpg", "jpeg", "webp", "avif"],
  video: ["mp4", "webm"],
  models: ["glb", "usdz"],
};
const blur =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSIzMCI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjMwIiBmaWxsPSIjZTVlNWUxIi8+PC9zdmc+";

function accessoryConcept(
  id: string,
  filename: string,
  alt: string,
): MediaAsset {
  return {
    id,
    category: "product-detail",
    kind: "image",
    src: `/media/accessories/${filename}`,
    alt,
    width: 1536,
    height: 1024,
    aspectRatio: "editorial-feature",
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Accessory concept for planning product fit and integration details.",
    credit: "ONESPACE concept visualisation",
  };
}

function presentationStationImage(
  id: string,
  filename: string,
  alt: string,
  width: number,
  height: number,
): MediaAsset {
  return {
    id,
    category: "product-detail",
    kind: "image",
    src: `/media/products/presentation-stations/${filename}`,
    alt,
    width,
    height,
    aspectRatio: studioRatio(width, height),
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Product concept view for discussing form, equipment integration and project fit.",
    credit: "ONESPACE concept visualisation",
  };
}

function learningFurnitureImage(
  id: string,
  filename: string,
  alt: string,
): MediaAsset {
  return {
    id,
    category: "product-detail",
    kind: "image",
    src: `/media/products/learning-furniture/${filename}`,
    alt,
    width: 1402,
    height: 1122,
    aspectRatio: "landscape-product",
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Product concept view for discussing form, equipment integration and project fit.",
    credit: "ONESPACE concept visualisation",
  };
}

function displayStandImage(
  id: string,
  filename: string,
  alt: string,
  width = 1402,
  height = 1122,
): MediaAsset {
  return {
    id,
    category: "product-detail",
    kind: "image",
    src: `/media/products/display-stands/${filename}`,
    alt,
    width,
    height,
    aspectRatio: studioRatio(width, height),
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Product concept view for discussing form, equipment integration and project fit.",
    credit: "ONESPACE concept visualisation",
  };
}

function mobileAvCartImage(
  id: string,
  filename: string,
  alt: string,
): MediaAsset {
  return {
    id,
    category: "product-detail",
    kind: "image",
    src: `/media/products/mobile-av-carts/${filename}`,
    alt,
    width: 1122,
    height: 1402,
    aspectRatio: "portrait-story",
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Product concept view for discussing form, equipment integration and project fit.",
    credit: "ONESPACE concept visualisation",
  };
}

function mediaWallImage(id: string, filename: string, alt: string): MediaAsset {
  return {
    id,
    category: "product-detail",
    kind: "image",
    src: `/media/products/media-walls-space-dividers/${filename}`,
    alt,
    width: 1402,
    height: 1122,
    aspectRatio: "landscape-product",
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Product concept view for discussing form, equipment integration and project fit.",
    credit: "ONESPACE concept visualisation",
  };
}

function collaborationTableImage(
  id: string,
  filename: string,
  alt: string,
  width = 1402,
  height = 1122,
): MediaAsset {
  return {
    id,
    category: "product-detail",
    kind: "image",
    src: `/media/products/collaboration-tables/${filename}`,
    alt,
    width,
    height,
    aspectRatio: studioRatio(width, height),
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Product concept view for discussing form, equipment integration and project fit.",
    credit: "ONESPACE concept visualisation",
  };
}

function technicalWorkstationImage(
  id: string,
  filename: string,
  alt: string,
): MediaAsset {
  return {
    id,
    category: "product-detail",
    kind: "image",
    src: `/media/products/technical-workstations/${filename}`,
    alt,
    width: 1536,
    height: 1024,
    aspectRatio: "editorial-feature",
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Product concept view for discussing form, equipment integration and project fit.",
    credit: "ONESPACE concept visualisation",
  };
}

function technologyCredenzaImage(
  id: string,
  filename: string,
  alt: string,
): MediaAsset {
  return {
    id,
    category: "product-detail",
    kind: "image",
    src: `/media/products/technology-credenzas/${filename}`,
    alt,
    width: 1536,
    height: 1024,
    aspectRatio: "editorial-feature",
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Product concept view for discussing form, equipment integration and project fit.",
    credit: "ONESPACE concept visualisation",
  };
}

function avEquipmentEnclosureImage(
  id: string,
  filename: string,
  alt: string,
  width = 1536,
  height = 1024,
): MediaAsset {
  return {
    id,
    category: "product-detail",
    kind: "image",
    src: `/media/products/av-equipment-enclosures/${filename}`,
    alt,
    width,
    height,
    aspectRatio: studioRatio(width, height),
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Product concept view for discussing form, equipment integration and project fit.",
    credit: "ONESPACE concept visualisation",
  };
}

function roomControlImage(
  id: string,
  filename: string,
  alt: string,
  width: number,
  height: number,
): MediaAsset {
  return {
    id,
    category: "product-detail",
    kind: "image",
    src: `/media/products/room-control-scheduling/${filename}`,
    alt,
    width,
    height,
    aspectRatio: studioRatio(width, height),
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Product concept view for discussing form, equipment integration and project fit.",
    credit: "ONESPACE concept visualisation",
  };
}

function interactiveKioskImage(
  id: string,
  filename: string,
  alt: string,
  width: number,
  height: number,
): MediaAsset {
  return {
    id,
    category: "product-detail",
    kind: "image",
    src: `/media/products/interactive-kiosks/${filename}`,
    alt,
    width,
    height,
    aspectRatio: studioRatio(width, height),
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Product concept view for discussing form, equipment integration and project fit.",
    credit: "ONESPACE concept visualisation",
  };
}

function generatedSectorHero(
  slug: string,
  name: string,
  alt: string,
): MediaAsset {
  return {
    id: `${slug}-sector-hero`,
    category: "sector-hero",
    kind: "image",
    src: `/media/sectors/generated/${slug}.jpg`,
    alt,
    width: 1448,
    height: 1086,
    aspectRatio: "product-hero",
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption: `${name} sector technology-furniture environment.`,
    credit: "Generated ONESPACE sector visual",
  };
}

export const mediaAssets = {
  productsMainHero: {
    id: "products-main-hero",
    category: "product-family-hero",
    kind: "image",
    src: "/media/hero/products-main-hero.png",
    alt: "Premium technology furniture product families arranged together, including a presentation station, mobile display stand, collaboration table and AV equipment enclosure",
    width: 1672,
    height: 941,
    aspectRatio: "homepage-hero",
    focalPoint: { x: 0.54, y: 0.52 },
    mobileFocalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption: "Technology furniture product families.",
    credit: "Generated ONESPACE hero visual",
  },
  spacesMainHero: {
    id: "spaces-main-hero",
    category: "space-hero",
    kind: "image",
    src: "/media/hero/spaces-main-hero.png",
    alt: "Modern technology-enabled workplace with collaboration table, lounge area, meeting room, display stand and integrated room control",
    width: 1672,
    height: 941,
    aspectRatio: "homepage-hero",
    focalPoint: { x: 0.58, y: 0.5 },
    mobileFocalPoint: { x: 0.58, y: 0.5 },
    blurDataURL: blur,
    caption: "Technology-shaped spaces.",
    credit: "Generated ONESPACE hero visual",
  },
  sectorsMainHero: {
    id: "sectors-main-hero",
    category: "sector-hero",
    kind: "image",
    src: "/media/hero/sectors-main-hero.png",
    alt: "Connected technology furniture environments for education, workplace, public service and specialist operations sectors",
    width: 1672,
    height: 941,
    aspectRatio: "homepage-hero",
    focalPoint: { x: 0.55, y: 0.52 },
    mobileFocalPoint: { x: 0.55, y: 0.5 },
    blurDataURL: blur,
    caption: "Sector application pathways.",
    credit: "Generated ONESPACE hero visual",
  },
  homepageHero: {
    id: "homepage-learning-hero",
    category: "space-hero",
    kind: "image",
    src: "/media/home/technology-learning-hero.png",
    alt: "Technology-enabled university collaboration space with an integrated presentation station, display and flexible learning furniture",
    width: 1672,
    height: 941,
    aspectRatio: "homepage-hero",
    focalPoint: { x: 0.62, y: 0.5 },
    mobileFocalPoint: { x: 0.66, y: 0.5 },
    blurDataURL: blur,
    caption: "Technology-enabled learning environment.",
    credit: "ONESPACE",
  },
  educationSpaceEnvironment: {
    id: "education-technology-space-environment",
    category: "space-hero",
    kind: "image",
    src: "/media/spaces/education-technology-space.png",
    alt: "Modern education technology space with presentation station, display stand, mobile AV cart, learning furniture and AV enclosure",
    width: 1586,
    height: 992,
    aspectRatio: "room-scene",
    focalPoint: { x: 0.5, y: 0.52 },
    mobileFocalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Education technology space with integrated ONESPACE product families.",
    credit: "Generated ONESPACE application visual",
  },
  corporateSpaceEnvironment: {
    id: "corporate-meeting-space-environment",
    category: "space-hero",
    kind: "image",
    src: "/media/spaces/corporate-meeting-space.png",
    alt: "Modern corporate meeting room with collaboration table, display, technology credenza, room control panel and AV enclosure",
    width: 1586,
    height: 992,
    aspectRatio: "room-scene",
    focalPoint: { x: 0.54, y: 0.5 },
    mobileFocalPoint: { x: 0.58, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Corporate meeting space with integrated ONESPACE product families.",
    credit: "Generated ONESPACE application visual",
  },
  specialistSpaceEnvironment: {
    id: "specialist-operations-space-environment",
    category: "space-hero",
    kind: "image",
    src: "/media/spaces/specialist-operations-space.png",
    alt: "Specialist operations room with technical workstations, media wall, technology credenza, AV racks and acoustic dividers",
    width: 1586,
    height: 992,
    aspectRatio: "room-scene",
    focalPoint: { x: 0.55, y: 0.5 },
    mobileFocalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Specialist operations space with integrated ONESPACE product families.",
    credit: "Generated ONESPACE application visual",
  },
  publicSelfServiceSpaceEnvironment: {
    id: "public-self-service-space-environment",
    category: "space-hero",
    kind: "image",
    src: "/media/spaces/public-self-service-space.png",
    alt: "Premium public self-service area with interactive kiosk, wayfinding display, scheduling panel and AV equipment enclosure",
    width: 1586,
    height: 992,
    aspectRatio: "room-scene",
    focalPoint: { x: 0.52, y: 0.5 },
    mobileFocalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption:
      "Public self-service space with integrated ONESPACE product families.",
    credit: "Generated ONESPACE application visual",
  },
  mobileAvStory: {
    id: "mobile-av-cart-story",
    category: "product-environment",
    kind: "image",
    src: "/media/home/mobile-av-cart-story.png",
    alt: "Graphite mobile AV cart with integrated display, camera and soundbar in a flexible teaching space",
    width: 1448,
    height: 1086,
    aspectRatio: "product-hero",
    focalPoint: { x: 0.5, y: 0.5 },
    blurDataURL: blur,
    caption: "Mobile AV furniture application.",
    credit: "ONESPACE",
  },
  arcConcept: presentationStationImage(
    "arc-presentation-station-concept",
    "ARC.png",
    "Concept render of a compact ARC presentation station",
    1122,
    1402,
  ),
  arcProConcept: presentationStationImage(
    "arc-pro-presentation-station-concept",
    "ARC pro.png",
    "Concept render of a wide ARC Pro multimedia presentation station",
    1122,
    1402,
  ),
  liftConcept: presentationStationImage(
    "lift-presentation-station-concept",
    "LIFT.png",
    "Concept render of a height-adjustable LIFT presentation station",
    1122,
    1402,
  ),
  liftAccessConcept: presentationStationImage(
    "lift-access-presentation-station-concept",
    "LIFT Access.png",
    "Concept render of an accessible height-adjustable LIFT Access presentation station",
    1122,
    1402,
  ),
  pivotConcept: presentationStationImage(
    "pivot-presentation-station-concept",
    "PIVOT.png",
    "Concept render of a PIVOT presentation station",
    1402,
    1122,
  ),
  eduStationConcept: presentationStationImage(
    "edu-instructor-station-concept",
    "EDU Station.png",
    "Concept render of an EDU multimedia instructor station",
    1402,
    1122,
  ),
  eduTeachingDeskConcept: learningFurnitureImage(
    "edu-teaching-desk-concept",
    "EDU.png",
    "Concept render of an EDU technology-ready teaching desk",
  ),
  learnCollaborationTableConcept: learningFurnitureImage(
    "learn-collaboration-table-concept",
    "LEARN.png",
    "Concept render of a LEARN collaboration table",
  ),
  labTechnologyBenchConcept: learningFurnitureImage(
    "lab-technology-bench-concept",
    "LAB.png",
    "Concept render of a LAB technology teaching bench",
  ),
  flexLearningTableConcept: learningFurnitureImage(
    "flex-learning-table-concept",
    "FLEX.png",
    "Concept render of a FLEX learning table",
  ),
  flexMobileConcept: learningFurnitureImage(
    "flex-mobile-learning-table-concept",
    "FLEX Mobile.png",
    "Concept render of a mobile FLEX learning table",
  ),
  moveCartConcept: mobileAvCartImage(
    "move-mobile-av-cart-concept",
    "MOVE.png",
    "Concept render of a compact MOVE single-display mobile AV cart",
  ),
  moveProCartConcept: mobileAvCartImage(
    "move-pro-mobile-av-cart-concept",
    "MOVE Pro.png",
    "Concept render of a MOVE Pro video-collaboration cart",
  ),
  moveDuoCartConcept: mobileAvCartImage(
    "move-duo-mobile-av-cart-concept",
    "MOVE Duo.png",
    "Concept render of a MOVE Duo dual-display mobile AV cart",
  ),
  moveEduCartConcept: mobileAvCartImage(
    "move-edu-mobile-av-cart-concept",
    "MOVE EDU.png",
    "Concept render of a MOVE Edu interactive-display cart",
  ),
  moveXlCartConcept: mobileAvCartImage(
    "move-xl-mobile-av-cart-concept",
    "MOVE XL.png",
    "Concept render of a large-format MOVE XL mobile AV cart",
  ),
  nexusCredenzaConcept: technologyCredenzaImage(
    "nexus-technology-credenza-concept",
    "NEXUS.png",
    "Concept render of a NEXUS technology credenza",
  ),
  nexusCompactCredenzaConcept: technologyCredenzaImage(
    "nexus-compact-credenza-concept",
    "NEXUS Compact.png",
    "Concept render of a NEXUS Compact technology credenza",
  ),
  nexusRackCredenzaConcept: technologyCredenzaImage(
    "nexus-rack-credenza-concept",
    "NEXUS Rack.png",
    "Concept render of a NEXUS Rack technology credenza",
  ),
  nexusEduCredenzaConcept: technologyCredenzaImage(
    "nexus-edu-credenza-concept",
    "NEXUS EDU.png",
    "Concept render of a NEXUS Edu classroom technology credenza",
  ),
  nexusWallCredenzaConcept: technologyCredenzaImage(
    "nexus-wall-credenza-concept",
    "NEXUS WALL.png",
    "Concept render of a wall-mounted NEXUS Wall technology credenza",
  ),
  coreEnclosureConcept: avEquipmentEnclosureImage(
    "core-equipment-enclosure-concept",
    "CORE.png",
    "Concept render of a CORE AV equipment enclosure",
  ),
  coreCompactEnclosureConcept: avEquipmentEnclosureImage(
    "core-compact-enclosure-concept",
    "CORE Compact.png",
    "Concept render of a CORE Compact equipment enclosure",
  ),
  coreWallEnclosureConcept: avEquipmentEnclosureImage(
    "core-wall-enclosure-concept",
    "CORE Wall.png",
    "Concept render of a wall-mounted CORE Wall equipment enclosure",
  ),
  coreMobileEnclosureConcept: avEquipmentEnclosureImage(
    "core-mobile-enclosure-concept",
    "CORE Mobile.png",
    "Concept render of a mobile CORE Mobile equipment enclosure",
  ),
  coreRackEnclosureConcept: avEquipmentEnclosureImage(
    "core-rack-enclosure-concept",
    "CORE Rack.png",
    "Concept render of a CORE Rack equipment enclosure",
    1024,
    1536,
  ),
  panelControllerStandConcept: roomControlImage(
    "panel-controller-stand-concept",
    "PANEL.png",
    "Concept render of a freestanding PANEL touch-controller stand",
    1024,
    1536,
  ),
  panelDeskControllerConcept: roomControlImage(
    "panel-desk-controller-concept",
    "PANEL Desk.png",
    "Concept render of a PANEL Desk touch-controller housing",
    1536,
    1024,
  ),
  panelWallControllerConcept: roomControlImage(
    "panel-wall-controller-concept",
    "PANEL Wall.png",
    "Concept render of a wall-mounted PANEL Wall touch-controller enclosure",
    1536,
    1024,
  ),
  scheduleRoomPanelConcept: roomControlImage(
    "schedule-room-panel-concept",
    "SCHEDULE.png",
    "Concept render of a SCHEDULE room-panel enclosure",
    1122,
    1402,
  ),
  dockTabletConcept: roomControlImage(
    "dock-tablet-dock-concept",
    "DOCK-updated.png",
    "Concept render of a DOCK tabletop enclosure",
    1254,
    1254,
  ),
  mediawallConcept: mediaWallImage(
    "mediawall-display-wall-concept",
    "MEDIAWALL.png",
    "Concept render of a MEDIAWALL display-integrated wall",
  ),
  mediawallMobileConcept: mediaWallImage(
    "mediawall-mobile-concept",
    "MEDIAWALL Mobile.png",
    "Concept render of a mobile MEDIAWALL",
  ),
  boundaryDividerConcept: mediaWallImage(
    "boundary-space-divider-concept",
    "BOUNDARY.png",
    "Concept render of BOUNDARY space-divider modules",
  ),
  shiftPartitionConcept: mediaWallImage(
    "shift-mobile-partition-concept",
    "SHIFT.png",
    "Concept render of SHIFT partition modules",
  ),
  focusCollaborationWallConcept: mediaWallImage(
    "focus-collaboration-wall-concept",
    "FOCUS.png",
    "Concept render of a FOCUS display-integrated collaboration wall",
  ),
  vistaDisplayStandConcept: displayStandImage(
    "vista-single-display-stand-concept",
    "VISTA.png",
    "Concept render of a VISTA single-display stand",
  ),
  vistaDuoDisplayStandConcept: displayStandImage(
    "vista-duo-display-stand-concept",
    "VISTA Duo.png",
    "Concept render of a VISTA Duo dual-display stand",
  ),
  vistaXlDisplayStandConcept: displayStandImage(
    "vista-xl-display-stand-concept",
    "VISTA XL.png",
    "Concept render of a large-format VISTA XL display stand",
  ),
  frameDisplayStructureConcept: displayStandImage(
    "frame-floor-to-wall-display-structure-concept",
    "FRAME.png",
    "Concept render of a FRAME display structure",
    1395,
    1127,
  ),
  frameWallDisplayStructureConcept: displayStandImage(
    "frame-wall-display-structure-concept",
    "FRAME Wall.png",
    "Concept render of a wall-mounted FRAME Wall display structure",
  ),
  forumTableConcept: collaborationTableImage(
    "forum-boardroom-table-concept",
    "FORUM.png",
    "Concept render of a FORUM technology-integrated boardroom table",
    1536,
    1024,
  ),
  convergeTableConcept: collaborationTableImage(
    "converge-video-conference-table-concept",
    "CONVERGE.png",
    "Concept render of a CONVERGE video-conference table",
  ),
  huddleTableConcept: collaborationTableImage(
    "huddle-table-concept",
    "HUDDLE.png",
    "Concept render of a HUDDLE technology-ready table",
  ),
  linkTableConcept: collaborationTableImage(
    "link-table-concept",
    "LINK.png",
    "Concept render of a LINK collaboration table",
  ),
  linkModularTableConcept: collaborationTableImage(
    "link-modular-table-concept",
    "LINK MODULAR.png",
    "Concept render of LINK Modular collaboration-table modules",
    1536,
    1024,
  ),
  touchKioskConcept: interactiveKioskImage(
    "touch-floor-kiosk-concept",
    "TOUCH.png",
    "Concept render of a floor-standing TOUCH interactive kiosk",
    1024,
    1536,
  ),
  touchWallKioskConcept: interactiveKioskImage(
    "touch-wall-kiosk-concept",
    "TOUCH Wall.png",
    "Concept render of a wall-mounted TOUCH Wall kiosk",
    1402,
    1122,
  ),
  touchMiniKioskConcept: interactiveKioskImage(
    "touch-mini-kiosk-concept",
    "TOUCH Mini.png",
    "Concept render of a compact TOUCH Mini tablet kiosk",
    1235,
    1274,
  ),
  wayKioskConcept: interactiveKioskImage(
    "way-wayfinding-kiosk-concept",
    "WAY.png",
    "Concept render of a tall WAY wayfinding kiosk",
    1024,
    1536,
  ),
  checkKioskConcept: interactiveKioskImage(
    "check-registration-kiosk-concept",
    "CHECK.png",
    "Concept render of a CHECK visitor-registration kiosk",
    1122,
    1402,
  ),
  analystWorkstationConcept: technicalWorkstationImage(
    "analyst-technical-workstation-concept",
    "ANALYST.png",
    "Representative concept render of an ANALYST technical workstation",
  ),
  studioWorkstationConcept: technicalWorkstationImage(
    "studio-technical-workstation-concept",
    "STUDIO.png",
    "Representative concept render of a STUDIO technical workstation",
  ),
  monitorWorkstationConcept: technicalWorkstationImage(
    "monitor-technical-workstation-concept",
    "MONITOR.png",
    "Representative concept render of a MONITOR technical workstation",
  ),
  techdeskWorkstationConcept: technicalWorkstationImage(
    "techdesk-technical-workstation-concept",
    "TECHDESK.png",
    "Representative concept render of a TECHDESK technical workstation",
  ),
  techdeskProWorkstationConcept: technicalWorkstationImage(
    "techdesk-pro-technical-workstation-concept",
    "TECHDESK Pro.png",
    "Representative concept render of a TECHDESK Pro technical workstation",
  ),
  displayMountingAccessoryConcept: accessoryConcept(
    "display-mounting-accessory-concept",
    "Display Mounting.png",
    "Display rails, articulated arms and dual monitor supports",
  ),
  cameraMountingAccessoryConcept: accessoryConcept(
    "camera-mounting-accessory-concept",
    "Camera Mounting.png",
    "Camera wall arms, adjustable heads and mounting plates",
  ),
  soundbarMountingAccessoryConcept: accessoryConcept(
    "soundbar-mounting-accessory-concept",
    "Soundbar Mounting.png",
    "Soundbar brackets, wall shelves and suspended supports",
  ),
  deviceShelvesAccessoryConcept: accessoryConcept(
    "device-shelves-accessory-concept",
    "Device Shelves.png",
    "Wall-mounted device shelves with slotted, wood-effect and transparent surfaces",
  ),
  rackIntegrationAccessoryConcept: accessoryConcept(
    "rack-integration-accessory-concept",
    "Rack Integration.png",
    "Rack rails, sliding trays, ventilated shelves and cable guides",
  ),
  powerAccessoryConcept: accessoryConcept(
    "power-accessory-concept",
    "Power.png",
    "Recessed power modules, desktop outlets and power strips",
  ),
  connectivityAccessoryConcept: accessoryConcept(
    "connectivity-accessory-concept",
    "Connectivity.png",
    "Connection panels, desktop hubs, data sockets and cable adapters",
  ),
  cableManagementAccessoryConcept: accessoryConcept(
    "cable-management-accessory-concept",
    "Cable Management.png",
    "Cable trays, channels, flexible spines, sleeves and brush plates",
  ),
  mobilityAccessoryConcept: accessoryConcept(
    "mobility-accessory-concept",
    "Mobility.png",
    "Locking castors, twin wheels, levelling feet and mobile platforms",
  ),
  securityAccessoryConcept: accessoryConcept(
    "security-accessory-concept",
    "Security.png",
    "Cabinet locks, keypads, access controls and locking furniture",
  ),
  accessibilityAccessoryConcept: accessoryConcept(
    "accessibility-accessory-concept",
    "Accessibility.png",
    "Seated workstation, height controls and accessible connection panels",
  ),
  equipmentCoolingAccessoryConcept: accessoryConcept(
    "equipment-cooling-accessory-concept",
    "Equipment Cooling.png",
    "Ventilated workstation, cabinet fans, top vents and air inlets",
  ),
} satisfies Record<string, MediaAsset>;

export const studioViews: Partial<Record<string, Record<string, string>>> =
  renderViews;

function renderAsset(slug: keyof typeof renderViews): MediaAsset {
  return {
    id: slug + "-render",
    category: "product-cutout",
    kind: "image",
    src: renderViews[slug].hero,
    alt: slug.replaceAll("-", " ").toUpperCase() + " perspective view",
    width: 2200,
    height: 1238,
    aspectRatio: "product-family-hero",
    focalPoint: { x: 0.5, y: 0.5 },
  };
}

export const productConceptMediaBySlug: Partial<Record<string, MediaAsset>> = {
  core: renderAsset("core"),
  "core-compact": renderAsset("core-compact"),
  "flexi-desk-type-01": renderAsset("flexi-desk-type-01"),
  "flexi-desk-type-02": renderAsset("flexi-desk-type-02"),
  "forum-d": renderAsset("forum-d"),
  "forum-e": renderAsset("forum-e"),
  "forum-h": renderAsset("forum-h"),
  "forum-q": renderAsset("forum-q"),
  "forum-t": renderAsset("forum-t"),
  "forum-x": renderAsset("forum-x"),
  "forum-y": renderAsset("forum-y"),
  arc: renderAsset("arc"),
  "arc-lite": renderAsset("arc-lite"),
  "arc-pro": mediaAssets.arcProConcept,
  lift: mediaAssets.liftConcept,
  "lift-access": mediaAssets.liftAccessConcept,
  pivot: renderAsset("pivot"),
  "edu-station": renderAsset("edu-station"),
  edu: mediaAssets.eduTeachingDeskConcept,
  learn: mediaAssets.learnCollaborationTableConcept,
  lab: mediaAssets.labTechnologyBenchConcept,
  flex: mediaAssets.flexLearningTableConcept,
  "flex-mobile": mediaAssets.flexMobileConcept,
  move: renderAsset("move"),
  "move-pro": mediaAssets.moveProCartConcept,
  "move-duo": renderAsset("move-duo"),
  "move-edu": renderAsset("move-edu"),
  "move-xl": mediaAssets.moveXlCartConcept,
  nexus: mediaAssets.nexusCredenzaConcept,
  "nexus-compact": mediaAssets.nexusCompactCredenzaConcept,
  "nexus-rack": mediaAssets.nexusRackCredenzaConcept,
  "nexus-edu": renderAsset("nexus-edu"),
  "nexus-wall": renderAsset("nexus-wall"),

  "core-wall": mediaAssets.coreWallEnclosureConcept,
  "core-mobile": mediaAssets.coreMobileEnclosureConcept,
  "core-rack": mediaAssets.coreRackEnclosureConcept,
  panel: mediaAssets.panelControllerStandConcept,
  "panel-desk": mediaAssets.panelDeskControllerConcept,
  "panel-wall": mediaAssets.panelWallControllerConcept,
  schedule: mediaAssets.scheduleRoomPanelConcept,
  dock: mediaAssets.dockTabletConcept,
  mediawall: mediaAssets.mediawallConcept,
  "mediawall-mobile": renderAsset("mediawall-mobile"),
  boundary: mediaAssets.boundaryDividerConcept,
  shift: mediaAssets.shiftPartitionConcept,
  focus: mediaAssets.focusCollaborationWallConcept,
  vista: renderAsset("vista"),
  "vista-duo": renderAsset("vista-duo"),
  "vista-xl": mediaAssets.vistaXlDisplayStandConcept,
  frame: renderAsset("frame"),
  "frame-wall": mediaAssets.frameWallDisplayStructureConcept,
  forum: mediaAssets.forumTableConcept,
  converge: mediaAssets.convergeTableConcept,
  huddle: renderAsset("huddle"),
  "huddle-table": {
    ...mediaAssets.huddleTableConcept,
    src: "/media/products/huddle-table/hero.webp",
    alt: "HUDDLE collaboration table with a rounded worktop and an upright display",
    width: 1800,
    height: 1013,
  },
  link: mediaAssets.linkTableConcept,
  "link-modular": mediaAssets.linkModularTableConcept,
  touch: renderAsset("touch"),
  "touch-wall": mediaAssets.touchWallKioskConcept,
  "touch-mini": mediaAssets.touchMiniKioskConcept,
  way: renderAsset("way"),
  check: renderAsset("check"),
  analyst: mediaAssets.analystWorkstationConcept,
  studio: mediaAssets.studioWorkstationConcept,
  monitor: mediaAssets.monitorWorkstationConcept,
  techdesk: mediaAssets.techdeskWorkstationConcept,
  "techdesk-pro": mediaAssets.techdeskProWorkstationConcept,
};

export const sectorHeroMediaBySlug: Partial<Record<string, MediaAsset>> = {
  "higher-education": generatedSectorHero(
    "higher-education",
    "Higher Education",
    "Modern university learning environment with integrated displays, presentation technology, mobile AV support and flexible furniture",
  ),
  schools: generatedSectorHero(
    "schools",
    "Schools",
    "Contemporary school classroom with flexible learning tables, interactive display, presentation station and mobile device storage",
  ),
  corporate: generatedSectorHero(
    "corporate",
    "Corporate",
    "Premium corporate meeting suite with collaboration table, integrated displays, video meeting equipment and concealed technology storage",
  ),
  government: generatedSectorHero(
    "government",
    "Government",
    "Modern civic council chamber with curved desks, microphones, display wall and secure equipment furniture",
  ),
  healthcare: generatedSectorHero(
    "healthcare",
    "Healthcare",
    "Clean healthcare consultation and training space with telehealth display, mobile technology furniture and integrated equipment storage",
  ),
  hospitality: generatedSectorHero(
    "hospitality",
    "Hospitality",
    "Upscale hotel conference environment with presentation technology, display wall, mobile AV cart and guest-facing control points",
  ),
  "public-spaces": generatedSectorHero(
    "public-spaces",
    "Public Spaces",
    "Bright public atrium with wayfinding kiosks, self-service technology, display wall and durable integrated furniture",
  ),
  "broadcast-media": generatedSectorHero(
    "broadcast-media",
    "Broadcast & Media",
    "Modern broadcast production suite with technical workstations, video monitor wall, equipment storage and acoustic surfaces",
  ),
  "control-command": generatedSectorHero(
    "control-command",
    "Control & Command",
    "Specialist command centre with operator consoles, monitoring displays, technical storage and integrated cable management",
  ),
  "training-centres": generatedSectorHero(
    "training-centres",
    "Training Centres",
    "Professional training centre with reconfigurable tables, presentation station, mobile AV support and room controls",
  ),
  "events-venues": generatedSectorHero(
    "events-venues",
    "Events & Venues",
    "Modern event venue with stage presentation station, large display, AV equipment furniture and venue control surfaces",
  ),
  "houses-of-worship": generatedSectorHero(
    "houses-of-worship",
    "Houses of Worship",
    "Contemporary worship and community gathering space with media production workstation, display screens and discreet AV furniture",
  ),
};

export const accessoryConceptMediaBySlug: Partial<Record<string, MediaAsset>> =
  {
    "display-mounting": mediaAssets.displayMountingAccessoryConcept,
    "camera-mounting": mediaAssets.cameraMountingAccessoryConcept,
    "soundbar-mounting": mediaAssets.soundbarMountingAccessoryConcept,
    "device-shelves": mediaAssets.deviceShelvesAccessoryConcept,
    "rack-integration": mediaAssets.rackIntegrationAccessoryConcept,
    power: mediaAssets.powerAccessoryConcept,
    connectivity: mediaAssets.connectivityAccessoryConcept,
    "cable-management": mediaAssets.cableManagementAccessoryConcept,
    mobility: mediaAssets.mobilityAccessoryConcept,
    security: mediaAssets.securityAccessoryConcept,
    accessibility: mediaAssets.accessibilityAccessoryConcept,
    "equipment-cooling": mediaAssets.equipmentCoolingAccessoryConcept,
  };

export function findMediaAsset(src: string) {
  return (Object.values(mediaAssets) as MediaAsset[]).find(
    (asset) => asset.src === src || asset.mobileSrc === src,
  );
}
