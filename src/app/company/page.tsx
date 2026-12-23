import { getPageSettings } from "@/lib/cms/page-settings";
import { roomEntry } from "@/components/sectors/sector-gallery";
import { spaces } from "@/content";
import Link from "@/components/navigation/page-link";
import Image from "next/image";
import { Collection, CompanyStory } from "@/components/layout/collection";
import { ProjectCta } from "@/components/layout/project-cta";
import { ArrowUpRight } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "@/components/ui/button";
import { brandSettings, companyPhoto } from "@/config/brand";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { routes } from "@/lib/routes";
export function generateMetadata() {
  return createWordPressMetadata({
    title: `About ${brandSettings.brandName}`,
    description:
      "Meet ONESPACE, the technology furniture company based in Udaipur, India. Discover our OnePWS heritage and how we work with architects and AV teams.",
    path: routes.company,
  });
}
export default async function Page() {
  const copy = await getPageSettings(routes.company);
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <section className="bg-brand-950 relative isolate flex min-h-[clamp(32rem,70svh,55rem)] items-end text-white">
        <Image
          src={companyPhoto.src}
          alt={companyPhoto.alt}
          fill
          sizes="(max-width: 1024px) 1024px, 100vw"
          priority
          className="-z-20 object-cover object-[38%_40%]"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(5,22,19,.78),transparent_25%,rgba(5,22,19,.86)_100%)]" />
        <div className="from-brand-950/70 absolute inset-0 -z-10 bg-linear-to-r to-transparent max-md:hidden" />
        <div className="mx-auto w-[90%] pt-36 pb-12 lg:pb-16">
          <p className="type-eyebrow text-[#beefd9]">
            {copy.eyebrow ?? "Udaipur, India / A OnePWS company"}
          </p>
          <h1 className="my-6 text-[clamp(3rem,7.5vw,9rem)] leading-none font-semibold tracking-[-.06em]">
            {copy.title ?? "About ONESPACE"}
          </h1>
          <p className="max-w-xl text-lg leading-relaxed md:text-xl">
            {copy.description ??
              "ONESPACE is a subsidiary of OnePWS Pvt. Ltd. We work with architects, audiovisual specialists and the people who use a room to design the furniture inside it."}
          </p>
        </div>
      </section>
      <section className="mx-auto grid w-[90%] gap-8 py-16 lg:grid-cols-2 lg:gap-[7%] lg:py-24">
        <div>
          <p className="type-eyebrow text-accent">Our purpose</p>
          <h2 className="mt-5 text-[clamp(2.4rem,4.4vw,5.5rem)] leading-[1.05] font-semibold tracking-[-.055em]">
            A room should feel <em className="text-accent">easy to use.</em>
          </h2>
        </div>
        <div className="max-w-2xl self-center">
          <p className="text-brand-900 text-xl leading-relaxed font-medium tracking-tight lg:text-2xl">
            A teacher should be able to change what’s on screen without turning
            away from the class. A remote colleague should be able to see
            everyone at the table.
          </p>
          <p className="text-ink-muted mt-5 text-lg leading-relaxed">
            These small moments depend on decisions made early in a project. At
            ONESPACE, we bring the furniture layout and the audiovisual plan
            together while there’s still time to move a camera, adjust a work
            surface or change a cable route.
          </p>
        </div>
      </section>
      <CompanyStory full />
      <section
        id="mission-vision"
        aria-label="Our mission and vision"
        className="bg-accent-light text-brand-900 scroll-mt-20"
      >
        <div className="mx-auto w-[90%] py-16 lg:py-24">
          <p className="type-eyebrow text-accent">Shared with OnePWS</p>
          <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-[7%]">
            <div className="border-brand-900/20 border-t pt-6">
              <h2 className="text-[clamp(2.25rem,3.6vw,4.5rem)] leading-tight font-semibold tracking-[-.055em]">
                Our <em className="text-accent">mission</em>
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed lg:text-xl">
                Our mission is to deliver what OnePWS calls a “Beyond the
                Obvious Experience.” For us, that means finding new ways to make
                shared spaces easier to use, earning our customers’ trust and
                building furniture our teams, partners and communities can take
                pride in.
              </p>
            </div>
            <div className="border-brand-900/20 border-t pt-6">
              <h2 className="text-[clamp(2.25rem,3.6vw,4.5rem)] leading-tight font-semibold tracking-[-.055em]">
                Our <em className="text-accent">vision</em>
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed lg:text-xl">
                We aim to become the world’s most admired technology furniture
                brand. We’ll pursue that goal by investing in research,
                developing our people and improving how we design and build
                furniture. Each advance in technology should help us raise the
                quality of what we make.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto w-[90%] py-16 lg:py-24">
        <p className="type-eyebrow text-accent">Working with ONESPACE</p>
        <h2 className="mt-5 max-w-[23ch] text-[clamp(2.25rem,4vw,5rem)] leading-[1.06] font-semibold tracking-[-.055em]">
          From room brief to installation
        </h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {[
            [
              "Understand the room",
              "We ask the people who use the space to walk us through a typical day. That tells us where they need to move, what they need to see and which controls they reach for most.",
            ],
            [
              "Coordinate the equipment",
              "We work with architects and AV integrators to check the proposed layout against the equipment list. Together we review screen heights, camera angles, power and access.",
            ],
            [
              "Prepare for handover",
              "We help project teams confirm finishes, request drawings and plan installation access. We also check how technicians will reach the equipment when it needs attention.",
            ],
          ].map(([title, text], index) => (
            <article key={title} className="border-line border-t pt-5">
              <p className="text-accent font-mono text-sm">0{index + 1}</p>
              <h3 className="mt-5 text-2xl font-semibold tracking-tight">
                {title}
              </h3>
              <p className="text-ink-muted mt-3 max-w-lg leading-relaxed">
                {text}
              </p>
            </article>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <PrimaryButton asChild>
            <Link href={routes.designSupport}>
              Explore design support <ArrowUpRight size={17} />
            </Link>
          </PrimaryButton>
          <SecondaryButton asChild>
            <Link href={routes.partners}>
              Partner with us <ArrowUpRight size={17} />
            </Link>
          </SecondaryButton>
        </div>
      </section>
      <WordPressPageContent path={routes.company} />
      <Collection
        rooms
        title="Spaces we design for"
        entries={(
          copy.spaces ?? [
            "collaborative-learning-space",
            "boardroom",
            "broadcast-studio",
          ]
        ).flatMap((slug) =>
          spaces.filter((space) => space.slug === slug).map(roomEntry),
        )}
      />
      <ProjectCta
        title="Talk to our design team"
        description="Share your room plan, equipment list and the activities your space needs to support."
        primaryAction={{ href: routes.contact, label: "Contact ONESPACE" }}
      />
    </main>
  );
}
