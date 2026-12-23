import type { Product } from "@/types/content";
import { productConceptMediaBySlug } from "@/content/media";

export interface ProductFeatureStory {
  title: string;
  explanation: string;
  topic: string;
  technicalNote?: string;
  media: string;
}
export interface ProductDetailContent {
  introduction: string;
  users: string;
  technology: string;
  problem: string;
  heroMedia: string;
  heroAlt: string;
  featureStories: ProductFeatureStory[];
  gallery?: { src: string; alt: string; label: string }[];
}
const environment = "/media/home/technology-learning-hero.png";
const mobile = "/media/home/mobile-av-cart-story.png";
const moveProConcept = "/media/products/mobile-av-carts/MOVE Pro.png";
const arcConcept = "/media/products/presentation-stations/ARC.png";
const forumConcept = "/media/products/collaboration-tables/FORUM.png";
const vistaConcept = "/media/products/display-stands/VISTA.png";
const nexusConcept = "/media/products/technology-credenzas/NEXUS.png";
const familyRepresentativeProduct: Record<string, string> = {
  "presentation-stations": "arc",
  "display-stands": "vista",
  "mobile-av-carts": "move",
  "technology-credenzas": "nexus",
  "collaboration-tables": "forum",
  "learning-furniture": "edu",
  "interactive-kiosks": "touch",
  "room-control-scheduling": "panel",
  "av-equipment-enclosures": "core",
  "media-walls-space-dividers": "mediawall",
  "technical-workstations": "analyst",
};
const details: Record<string, ProductDetailContent> = {
  "huddle-table": {
    introduction:
      "Bring the team together around a drawing, a presentation or a video call. HUDDLE places the screen at the head of the table so everyone can follow the same discussion.",
    users:
      "Small teams reviewing work together in huddle rooms and meeting spaces.",
    technology:
      "The layout shows a screen and camera on the upright panel. Confirm the equipment package and connection requirements with your project team.",
    problem:
      "With the display off the worktop, the team can spread out laptops and notes during a review.",
    heroMedia: "/media/products/huddle-table/hero.webp",
    heroAlt:
      "HUDDLE with an upright display, rounded white top and dark pedestal",
    featureStories: [
      {
        title: "A shared view from both sides",
        topic: "Video meetings",
        explanation:
          "A camera above the display faces along the table. People on either side can look towards the screen during a call.",
        media: "/media/products/huddle-table/hero.webp",
      },
      {
        title: "Space for the work in front of you",
        topic: "Table layout",
        explanation:
          "A narrow strip runs along the centre of the white worktop, leaving space on both sides for notes and laptops.",
        media: "/media/products/huddle-table/alternate.webp",
      },
      {
        title: "Room at the end of the table",
        topic: "Seating and circulation",
        explanation:
          "The curved end faces away from the display. Check chair clearance and the route around the foot rail when placing the table in a small room.",
        media: "/media/products/huddle-table/alternate.webp",
      },
    ],
    gallery: [
      {
        src: "/media/products/huddle-table/alternate.webp",
        alt: "HUDDLE table with a curved end and foot rail",
        label: "Table profile",
      },
    ],
  },
  arc: {
    introduction:
      "ARC is a presentation-station series for teaching, presenting and controlling room technology from a coordinated furniture position.",
    users:
      "Intended for educators, presenters and room operators working in teaching and presentation spaces.",
    technology:
      "The product architecture helps organise presentation devices, room controls and connected AV equipment around the presenter.",
    problem:
      "ARC provides a defined physical location for the presenter, user controls and supporting technology while keeping project infrastructure organised.",
    heroMedia: arcConcept,
    heroAlt:
      "Representative concept render of a compact graphite and light-oak ARC presentation station",
    featureStories: [
      {
        title: "Presentation technology at the point of use",
        topic: "Display integration",
        explanation:
          "The station establishes a clear presenter position in relation to the room display and audience.",
        technicalNote:
          "Display and control selections are confirmed against the project equipment list.",
        media: arcConcept,
      },
      {
        title: "Equipment access",
        topic: "Serviceability",
        explanation:
          "The furniture concept considers how installed devices can be reached during integration and service.",
        media: arcConcept,
      },
      {
        title: "Cable routing",
        topic: "Cable management",
        explanation:
          "Planned pathways support an orderly transition between user devices, installed equipment and room infrastructure.",
        media: arcConcept,
      },
    ],
  },
  "move-pro": {
    introduction:
      "MOVE Pro is a mobile AV-cart series for flexible teaching, training, meeting and collaboration environments.",
    users:
      "Intended for education teams, workplace users and AV teams that need technology to move between positions or rooms.",
    technology:
      "The product format is intended to bring display, camera, audio and connected-device categories together on a mobile furniture structure.",
    problem:
      "MOVE Pro provides a coordinated mobile location for shared display and collaboration technology in spaces that cannot rely on one fixed installation.",
    heroMedia: moveProConcept,
    heroAlt:
      "Representative concept render of a graphite MOVE Pro video-collaboration cart with an oak shelf and ventilated equipment enclosure",
    featureStories: [
      {
        title: "Technology that moves with the room",
        topic: "Mobility",
        explanation:
          "A mobile furniture format allows shared technology to be repositioned as the space changes.",
        technicalNote:
          "Mobility and installed equipment are confirmed during project review.",
        media: moveProConcept,
      },
      {
        title: "Camera and soundbar positions",
        topic: "AV integration",
        explanation:
          "The product architecture anticipates coordinated locations for collaboration peripherals around the display.",
        media: moveProConcept,
      },
      {
        title: "Contained equipment",
        topic: "Equipment access",
        explanation:
          "Supporting devices can be organised within the furniture footprint rather than distributed around the room.",
        media: moveProConcept,
      },
    ],
  },
  nexus: {
    introduction:
      "NEXUS is a technology-credenza series for concealing, organising and supporting AV, IT and video-collaboration equipment.",
    users:
      "Intended for project teams creating boardrooms, meeting rooms and presentation spaces with an architectural furniture requirement.",
    technology:
      "The credenza format is intended to coordinate equipment, display support, power, data and service access behind a calm architectural exterior.",
    problem:
      "NEXUS provides a furniture-led alternative to dispersed equipment storage while preserving an intentional room appearance.",
    heroMedia: nexusConcept,
    heroAlt:
      "Representative concept render of a long graphite and light-oak NEXUS technology credenza with four equipment bays",
    featureStories: [
      {
        title: "Equipment behind the architecture",
        topic: "Equipment housing",
        explanation:
          "The credenza format creates a defined zone for technology without allowing equipment to dominate the room.",
        media: nexusConcept,
      },
      {
        title: "Service access",
        topic: "Serviceability",
        explanation:
          "Access requirements are considered as part of the furniture arrangement for installation and ongoing support.",
        media: nexusConcept,
      },
      {
        title: "Ventilation planning",
        topic: "Ventilation",
        explanation:
          "Equipment heat and airflow needs are reviewed as part of project configuration.",
        technicalNote:
          "Cooling requirements depend on the final equipment schedule.",
        media: nexusConcept,
      },
    ],
  },
  vista: {
    introduction:
      "VISTA is a display-stand series for supporting display-led presentation and collaboration environments.",
    users:
      "Intended for meeting, education and shared spaces that require a freestanding display position.",
    technology:
      "The stand format is intended to coordinate the display with camera, audio and device-support categories.",
    problem:
      "VISTA creates a deliberate furniture structure for display technology where a wall-mounted installation is not appropriate.",
    heroMedia: vistaConcept,
    heroAlt:
      "Representative concept render of a fixed graphite VISTA single-display stand with an oak equipment shelf",
    featureStories: [
      {
        title: "Display-led architecture",
        topic: "Display integration",
        explanation:
          "The stand establishes the display as a considered part of the room rather than a separate equipment installation.",
        media: vistaConcept,
      },
      {
        title: "Collaboration peripherals",
        topic: "Camera and soundbar integration",
        explanation:
          "Related camera and audio positions can be considered around the central display arrangement.",
        media: vistaConcept,
      },
      {
        title: "Infrastructure routing",
        topic: "Cable management",
        explanation:
          "The furniture structure provides a route between mounted technology, supporting devices and room services.",
        media: vistaConcept,
      },
    ],
  },
  forum: {
    introduction:
      "FORUM is a collaboration-table series for hybrid meetings, boardrooms and technology-enabled group work.",
    users:
      "Intended for meeting participants, project teams and organisations combining in-room and remote collaboration.",
    technology:
      "The table format is intended to coordinate user connectivity, shared technology and room infrastructure at the meeting position.",
    problem:
      "FORUM brings people, devices and shared room technology into one planned collaboration setting.",
    heroMedia: forumConcept,
    heroAlt:
      "Representative concept render of a long graphite and light-oak FORUM technology-integrated boardroom table",
    featureStories: [
      {
        title: "Technology at the table",
        topic: "Power and connectivity",
        explanation:
          "The table creates an organised point for participant devices and shared meeting technology.",
        technicalNote:
          "Power and connectivity modules are selected during project configuration.",
        media: forumConcept,
      },
      {
        title: "Shared content",
        topic: "Display integration",
        explanation:
          "Furniture orientation and room technology can be considered together for equitable viewing and participation.",
        media: forumConcept,
      },
      {
        title: "Modular planning",
        topic: "Modular accessories",
        explanation:
          "The series can be planned with accessory categories for different room formats and meeting needs.",
        media: forumConcept,
      },
    ],
  },
  "techdesk-pro": {
    introduction:
      "TECHDESK Pro is a technical-workstation series for monitoring, editing, analysing and specialist technology tasks.",
    users:
      "Intended for technical operators, analysts, editors and production teams working with multiple devices and information sources.",
    technology:
      "The workstation format is intended to organise user equipment, supporting hardware, cable routes and service requirements.",
    problem:
      "TECHDESK Pro creates a defined technical working position without presenting ONESPACE as a control-room-only brand.",
    heroMedia: environment,
    heroAlt:
      "Refined technical furniture in a contemporary technology workspace",
    featureStories: [
      {
        title: "A structured technical position",
        topic: "Equipment integration",
        explanation:
          "The workstation organises user-facing technology and supporting devices around a focused working position.",
        media: environment,
      },
      {
        title: "Equipment and cable access",
        topic: "Serviceability",
        explanation:
          "Routing and access zones can be planned around the final device schedule.",
        media: environment,
      },
      {
        title: "Adaptable accessories",
        topic: "Modular accessories",
        explanation:
          "Accessory categories extend the workstation for different user devices and project infrastructure.",
        media: environment,
      },
    ],
  },
};
export function getProductDetailContent(
  product: Product,
): ProductDetailContent {
  const concept = productConceptMediaBySlug[product.slug];
  const conceptImage = concept?.kind === "image" ? concept : null;
  const familyConcept =
    productConceptMediaBySlug[familyRepresentativeProduct[product.family]];
  const familyConceptImage =
    familyConcept?.kind === "image" ? familyConcept : null;
  const representativeMedia =
    conceptImage?.src ??
    familyConceptImage?.src ??
    (product.family === "mobile-av-carts" ? mobile : environment);
  const representativeAlt =
    conceptImage?.alt ??
    familyConceptImage?.alt ??
    `Representative technology-enabled environment for the ${product.name} series`;
  const editorialDetail = details[product.slug];

  if (editorialDetail) {
    return {
      ...editorialDetail,
      heroMedia: representativeMedia,
      heroAlt: representativeAlt,
    };
  }

  return {
    introduction: product.summary,
    users:
      "Intended for project teams, designers, AV consultants and end users planning a technology-enabled room.",
    technology:
      "Used to coordinate equipment, power, data, mounting, cable routing and service access around a clear furniture position.",
    problem: `${product.name} helps reduce exposed hardware, unclear cable paths and disconnected room technology by giving the project a planned product format.`,
    heroMedia: representativeMedia,
    heroAlt: representativeAlt,
    featureStories: [
      {
        title: "Technology integration",
        topic: "Room planning",
        explanation:
          "Plan device locations, cable paths and user access around the product from the start.",
        media: representativeMedia,
      },
      {
        title: "Equipment access",
        topic: "Serviceability",
        explanation:
          "Keep service and maintenance in view while the equipment schedule and room layout are being confirmed.",
        media: representativeMedia,
      },
      {
        title: "Modular accessories",
        topic: "Configuration",
        explanation:
          "Select accessory groups to support displays, cameras, controllers, power, cable routing, mobility or security.",
        media: representativeMedia,
      },
    ],
  };
}
export const representativeProductSlugs = Object.keys(details).filter(slug=>slug === "arc" || slug === "vista");
