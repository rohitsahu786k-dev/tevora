import { ManagedHero } from "@/components/cms/managed-hero";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowUpRight,
  Boxes,
  CircuitBoard,
  DraftingCompass,
  Handshake,
  Megaphone,
  SlidersHorizontal,
} from "lucide-react";
import { RelatedCarousel } from "@/components/products/single/related-carousel";
import { sectors } from "@/content";
import { PartnerEnquiryForm } from "./partner-enquiry-form";

import { ProjectCta } from "@/components/layout/project-cta";
import { PrimaryButton, SecondaryButton } from "@/components/ui/button";
import { Accordion } from "@/components/ui/disclosure";
import {
  Container,
  Eyebrow,
  Section,
  SectionHeader,
} from "@/components/ui/system";
import {
  advantages,
  journey,
  networkFaqs,
  opportunities,
  partnerIndustries,
} from "@/content/partner-network";
import { routes } from "@/lib/routes";

const applicationAnchor = "#partner-application";
const benefitIcons = [
  Boxes,
  CircuitBoard,
  DraftingCompass,
  Megaphone,
  SlidersHorizontal,
  Handshake,
];

export function PartnerNetworkHero() {
  return (
    <ManagedHero
      path="/partners"
      headingId="partner-network-title"
      eyebrow="ONESPACE Partner Network"
      title={
        <>
          Better Spaces.{" "}
          <span className="text-ink-muted block">Stronger Partnerships.</span>
        </>
      }
      description="Grow your business with ONESPACE technology-integrated furniture and expert support for workplaces, learning environments and specialist spaces."
      actions={
        <>
          <PrimaryButton asChild>
            <Link href={applicationAnchor}>
              Become a Partner <ArrowUpRight aria-hidden className="size-4" />
            </Link>
          </PrimaryButton>
          <SecondaryButton asChild>
            <Link href="#partner-types">Explore Partnership Opportunities</Link>
          </SecondaryButton>
        </>
      }
    />
  );
}

export function PartnerAdvantages() {
  return (
    <Section tone="white">
      <Container>
        <SectionHeader
          eyebrow="The ONESPACE Advantage"
          title="Designed for Your Business to Grow."
          description="We bring furniture, engineering and technology integration together to help our partners deliver better solutions to their customers."
        />
        <ul className="border-line bg-line grid gap-px overflow-hidden rounded-xl border sm:grid-cols-2 lg:grid-cols-3">
          {advantages.map(([title, description], index) => {
            const Icon = benefitIcons[index];
            return (
              <li key={title} className="bg-surface p-6 md:p-8">
                {Icon && <Icon aria-hidden className="text-accent size-6" />}
                <h3 className="type-h4 mt-5">{title}</h3>
                <p className="type-body-sm text-ink-muted mt-2">
                  {description}
                </p>
              </li>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
}

export function PartnershipOpportunities() {
  return (
    <Section id="partner-types" className="scroll-mt-24">
      <Container>
        <SectionHeader
          eyebrow="Find Your Partnership"
          title="Different Businesses. One Shared Vision."
          description="Whether you sell, distribute, design, specify or integrate technology solutions, ONESPACE offers partnership opportunities aligned with your business capabilities."
        />
        <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {opportunities.map(
            ([id, title, description, audience, action], index) => (
              <li
                key={id}
                id={id}
                className="border-line bg-surface flex scroll-mt-24 flex-col rounded-xl border p-6 md:p-8"
              >
                <span aria-hidden className="type-model text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="type-h4 mt-4">{title}</h3>
                <p className="type-body-sm text-ink-muted mt-3">
                  {description}
                </p>
                <p className="type-body-sm mt-4 mb-5">
                  <strong>Ideal for:</strong> {audience}
                </p>
                <Link
                  href={{
                    pathname: routes.partners,
                    query: { type: id },
                    hash: applicationAnchor,
                  }}
                  className="motion-link text-accent mt-auto inline-flex min-h-11 w-fit items-center gap-2 text-sm font-semibold"
                >
                  {action}{" "}
                  <ArrowUpRight aria-hidden className="size-4 shrink-0" />
                </Link>
              </li>
            ),
          )}
        </ol>
      </Container>
    </Section>
  );
}

export function PartnerIndustries() {
  return (
    <RelatedCarousel
      id="industries"
      title="One Portfolio. Diverse Possibilities."
      noun="industry"
      nounPlural="industries"
      allLink={{ href: routes.sectors, label: "Explore Our Solutions" }}
      items={partnerIndustries.map(([industry, slug, image]) => ({
        slug,
        name: industry,
        src: image,
        alt: industry,
        use: "Multiple sectors. More opportunities.",
        detail: sectors.find((sector) => sector.slug === slug)?.summary ?? "",
        href: routes.sector(slug),
      }))}
    />
  );
}

export function PartnershipJourney() {
  return (
    <Section tone="white">
      <Container>
        <SectionHeader
          eyebrow="Let's Get Started"
          title="Your Journey to Becoming a Partner."
        />
        <ol className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {journey.map(([title, description], index) => (
            <li key={title} className="border-accent border-t-2 pt-5">
              <span aria-hidden className="type-model text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="type-h4 mt-3">{title}</h3>
              <p className="type-body-sm text-ink-muted mt-2">{description}</p>
            </li>
          ))}
        </ol>
        <p className="type-body-sm text-ink-muted mt-8 max-w-3xl">
          We welcome organisations with relevant industry experience, technical
          expertise, strong market knowledge and a commitment to professional
          business practices.
        </p>
      </Container>
    </Section>
  );
}

export function PartnerApplicationSection() {
  return (
    <Section id="partner-application" tone="muted" className="scroll-mt-24">
      <Container className="grid items-start gap-8 lg:grid-cols-[.65fr_1.35fr] lg:gap-14">
        <header>
          <Eyebrow>Partner Enquiry</Eyebrow>
          <h2 className="type-section mt-4">Become a Partner</h2>
          <p className="type-body-lg text-ink-muted mt-5 max-w-md">
            Share your basic business details and the partnerships you’re
            interested in. Our team will review your enquiry and follow up on
            next steps.
          </p>
          <Link
            href={routes.legal("privacy-policy")}
            className="motion-link mt-5 inline-block text-sm font-semibold"
          >
            Privacy Policy <span aria-hidden>↗</span>
          </Link>
        </header>
        <div className="border-line bg-surface min-w-0 rounded-2xl border p-5 sm:p-8">
          <Suspense fallback={<p role="status">Loading partner enquiry…</p>}>
            <PartnerEnquiryForm />
          </Suspense>
        </div>
      </Container>
    </Section>
  );
}

export function PartnerNetworkFaq() {
  return (
    <Section tone="white">
      <Container className="grid items-start gap-8 lg:grid-cols-[.85fr_1.15fr]">
        <header>
          <Eyebrow>Frequently Asked Questions</Eyebrow>
          <h2 className="type-section mt-4">Everything You Need to Know.</h2>
        </header>
        <Accordion items={networkFaqs} />
      </Container>
    </Section>
  );
}

export function PartnerNetworkCta() {
  return (
    <ProjectCta
      title="Let's Build Better"
      accent="Spaces Together."
      description="Connect with ONESPACE to explore new markets, expand your capabilities and deliver technology-ready spaces that create lasting value for your customers."
      actions={
        <>
          <PrimaryButton
            asChild
            className="shrink-0 max-md:w-full lg:px-7 lg:py-5 lg:text-base"
          >
            <Link href={applicationAnchor}>
              Become a Partner <ArrowUpRight aria-hidden className="size-4" />
            </Link>
          </PrimaryButton>
          <SecondaryButton
            asChild
            className="shrink-0 max-md:w-full lg:px-7 lg:py-5 lg:text-base"
          >
            <Link href={routes.contact}>Contact Our Team</Link>
          </SecondaryButton>
        </>
      }
    />
  );
}
