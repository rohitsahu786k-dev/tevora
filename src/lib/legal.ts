import { routes } from "@/lib/routes";

/** Policy pages are authored in WordPress; the WordPress page slug matches `slug`. */
export const legalPages = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    description:
      "How ONESPACE collects, uses, shares and protects personal information.",
  },
  {
    slug: "cookie-policy",
    title: "Cookie Policy",
    description:
      "The cookies and similar technologies used on the ONESPACE website and how to control them.",
  },
  {
    slug: "terms-of-use",
    title: "Website Terms of Use",
    description: "The terms that apply when you use the ONESPACE website.",
  },
  {
    slug: "terms-and-conditions-of-sale",
    title: "Terms and Conditions of Sale",
    description:
      "Standard terms for the supply of ONESPACE products, accessories and services.",
  },
  {
    slug: "warranty-policy",
    title: "Warranty Policy",
    description:
      "What the ONESPACE product warranty covers and how to make a claim.",
  },
  {
    slug: "shipping-and-returns-policy",
    title: "Shipping and Returns Policy",
    description:
      "How ONESPACE delivers products and handles returns and claims.",
  },
  {
    slug: "accessibility-statement",
    title: "Accessibility Statement",
    description:
      "Our commitment to an accessible website and how to report a problem.",
  },
] as const;

export type LegalSlug = (typeof legalPages)[number]["slug"];

export function getLegalPage(slug: string) {
  return legalPages.find((page) => page.slug === slug);
}

export const legalLinks = legalPages.map((page) => ({
  label: page.title,
  href: routes.legal(page.slug),
}));
