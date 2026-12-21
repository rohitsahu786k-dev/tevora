import type { BrandSettings } from "@/types/content";

export const brandSettings: BrandSettings = {
  brandName: "ONESPACE",
  brandDescriptor: "Technology Furniture",
  brandLine: "Technology, built into the space.",
  shortDescription:
    "Furniture for classrooms, meeting rooms and control centres.",
  longDescription:
    "Technology-integrated furniture for presenting, teaching, meeting, collaborating, communicating and controlling.",
  logoLight: "/identity/onespace-signature-light.png",
  logoDark: "/identity/onespace-signature-dark.png",
  brandSymbol: "/brand/onespace-symbol.svg",
  favicon: "/identity/onespace-icon.svg",
  primaryColour: "#18302b",
  accentColour: "#2f7968",
  parentBrandName: "OnePWS",
  parentBrandVisibility: false,
  parentBrandRelationshipText: "A OnePWS Company",
  legalCompanyName: "ONESPACE",
  contactDetails: {
    email: "marketing@onepws.com",
    phone: "+91 92518 59361",
    address:
      "B-438, Road No. 18A, Bhamashah Industrial Area, Kaladwas, Udaipur, Rajasthan 313003, India",
  },
  socialLinks: [],
  regionalSettings: {
    region: "Global",
    language: "en",
    locale: "en",
    currency: null,
  },
  seoDefaults: {
    titleTemplate: "%s | ONESPACE",
    title: "ONESPACE | Technology Furniture",
    description: "Technology, built into the space.",
  },
};

export type BrandConfig = typeof brandSettings;

export const companyPhoto = {
  src: "/identity/pws-banner-img.webp",
  alt: "OnePWS building in Udaipur with a palm-lined entrance and landscaped grounds",
};
