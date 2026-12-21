import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { brandSettings } from "@/config/brand";
import { productFamilies, sectors } from "@/content";
import { CookieSettingsButton } from "@/components/consent/cookie-settings-button";
import { legalLinks } from "@/lib/legal";
import { routes } from "@/lib/routes";
import { ViewportReveal } from "@/components/motion/reveal";
import { BrandLogo } from "@/components/brand/brand-logo";
import { RingPattern } from "./ring-pattern";

const spaceLinks = [
  { label: "Education", href: "/spaces#education-spaces" },
  { label: "Corporate", href: "/spaces#corporate-spaces" },
  { label: "Specialist", href: "/spaces#specialist-spaces" },
  {
    label: "Public and Self-Service",
    href: "/spaces#public-and-self-service-spaces",
  },
];
const resourceLinks = [
  { label: "Resources", href: routes.resources },
  { label: "Posts", href: routes.posts },
  { label: "Design Support", href: routes.designSupport },
  { label: "Projects", href: routes.projects },
  { label: "Configure", href: routes.configure },
];
const partnerLinks = [
  { label: "Partner Network", href: routes.partners },
  { label: "Become a Partner", href: routes.partnerApply },
];

const countryOptions = [
  "Global",
  "Australia",
  "Bahrain",
  "Bangladesh",
  "Bhutan",
  "Canada",
  "China",
  "France",
  "Germany",
  "India",
  "Indonesia",
  "Italy",
  "Japan",
  "Kuwait",
  "Malaysia",
  "Maldives",
  "Nepal",
  "Netherlands",
  "New Zealand",
  "Oman",
  "Pakistan",
  "Philippines",
  "Qatar",
  "Saudi Arabia",
  "Singapore",
  "South Africa",
  "South Korea",
  "Sri Lanka",
  "Thailand",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Vietnam",
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-brand-950 relative isolate overflow-clip border-t border-white/15 text-white">
      <RingPattern inverse />
      <div className="site-content py-16 md:py-20">
        <ViewportReveal amount={0.08}>
          <div className="grid gap-12 border-b border-white/15 pb-16 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Link href={routes.home} className="inline-block">
                <BrandLogo variant="light" className="w-72 max-w-full" />
              </Link>
              <p className="type-body-lg mt-8 max-w-sm text-white/75">
                {brandSettings.brandLine}
              </p>
              <p className="type-body-sm mt-12 max-w-sm text-white/70">
                Udaipur, Rajasthan, India.
              </p>
              <div className="mt-6 flex items-center gap-6">
                <Image
                  src="/brand/make-in-india.png"
                  alt="Make in India"
                  width={467}
                  height={213}
                  unoptimized
                  className="h-auto w-44 min-w-0 grayscale invert contrast-125"
                />
                <a
                  href="https://onepws.com/wp-content/uploads/2026/04/ISO_9001-ENG-C706530-4-20260317_page-0001.webp"
                  className="shrink-0 transition-opacity hover:opacity-80"
                >
                  <Image
                    src="/brand/onepws-iso-9001.svg"
                    alt="View OnePWS ISO 9001:2015 certificate issued by DNV"
                    width={84}
                    height={84}
                  />
                </a>
              </div>
            </div>
            <div className="grid gap-10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4">
              <FooterGroup title="Product Families">
                {productFamilies.map((family) => (
                  <FooterLink
                    key={family.slug}
                    href={routes.productFamily(family.slug)}
                  >
                    {family.name}
                  </FooterLink>
                ))}
              </FooterGroup>
              <div className="space-y-10">
                <FooterGroup title="Spaces">
                  {spaceLinks.map((item) => (
                    <FooterLink key={item.label} href={item.href}>
                      {item.label}
                    </FooterLink>
                  ))}
                </FooterGroup>
                <FooterGroup title="Resources">
                  {resourceLinks.map((item) => (
                    <FooterLink key={item.label} href={item.href}>
                      {item.label}
                    </FooterLink>
                  ))}
                </FooterGroup>
              </div>
              <FooterGroup title="Sectors">
                {sectors.map((sector) => (
                  <FooterLink
                    key={sector.slug}
                    href={routes.sector(sector.slug)}
                  >
                    {sector.name}
                  </FooterLink>
                ))}
              </FooterGroup>
              <div className="space-y-10">
                <FooterGroup title={brandSettings.brandName}>
                  <FooterLink href={routes.company}>Company</FooterLink>
                  <FooterLink href={routes.contact}>Contact</FooterLink>
                </FooterGroup>
                <FooterGroup title="Partners">
                  {partnerLinks.map((item) => (
                    <FooterLink key={item.href} href={item.href}>
                      {item.label}
                    </FooterLink>
                  ))}
                </FooterGroup>
                <div>
                  <p className="type-eyebrow text-white/70">Country / Region</p>
                  <label className="sr-only" htmlFor="region-selector">
                    Select your country or region
                  </label>
                  <select
                    id="region-selector"
                    defaultValue={brandSettings.regionalSettings.region}
                    className="mt-4 min-h-12 w-full border border-white/25 bg-transparent px-3 text-sm text-white"
                  >
                    {countryOptions.map((country) => (
                      <option
                        key={country}
                        value={country}
                        className="text-graphite"
                      >
                        {country}
                      </option>
                    ))}
                  </select>
                </div>
                {brandSettings.socialLinks.length > 0 && (
                  <FooterGroup title="Social">
                    {brandSettings.socialLinks.map((item) => (
                      <FooterLink key={item.href} href={item.href}>
                        {item.label}
                      </FooterLink>
                    ))}
                  </FooterGroup>
                )}
              </div>
            </div>
          </div>
          {brandSettings.parentBrandVisibility && (
            <div className="border-b border-white/15 py-8">
              <p className="type-h4">
                {brandSettings.brandName} by {brandSettings.parentBrandName}
              </p>
              <p className="type-body-sm mt-2 text-white/70">
                {brandSettings.parentBrandRelationshipText}
              </p>
            </div>
          )}
          <div className="flex flex-col gap-5 pt-8 text-xs text-white/70 md:flex-row md:items-center md:justify-between">
            <p>
              © {new Date().getFullYear()} {brandSettings.legalCompanyName}. All
              rights reserved.
            </p>
            <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-1">
              {legalLinks.map((item) => (
                <FooterLink key={item.href} href={item.href}>
                  {item.label}
                </FooterLink>
              ))}
              <CookieSettingsButton />
            </nav>
          </div>
        </ViewportReveal>
      </div>
    </footer>
  );
}
function FooterGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h2 className="type-eyebrow text-white/70">{title}</h2>
      <div className="mt-4 grid">{children}</div>
    </div>
  );
}
function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href as never}
      className="motion-link flex min-h-9 w-fit items-center text-xs leading-5 text-white/70 hover:text-emerald-300"
    >
      {children}
    </Link>
  );
}
