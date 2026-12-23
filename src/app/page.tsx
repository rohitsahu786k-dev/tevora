import { PlanningTools } from "@/components/home/planning-tools";
import { getHomeHighlights } from "@/lib/cms/home-highlights";
import { ClientReviews } from "@/components/home/customer-stories";
import { familyEntry, roomEntry } from "@/components/sectors/sector-gallery";
import { getPageSettings } from "@/lib/cms/page-settings";
import { Collection, CompanyStory } from "@/components/layout/collection";
import { ProjectCta } from "@/components/layout/project-cta";
import { Suspense } from "react";
import {
  BrandStrip,
  Industries,
  WhyOnespace,
  LatestArticles,
  Partnership,
} from "@/components/home/home-sections";
import { productFamilies, spaces } from "@/content";
import { routes } from "@/lib/routes";
import { WordPressPageContent } from "@/components/cms/wordpress-page-content";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { HomeHero } from "@/components/motion/home-hero";

const familySlugs = [
  "presentation-stations",
  "display-stands",
  "mobile-av-carts",
  "technology-credenzas",
  "collaboration-tables",
  "interactive-kiosks",
];
const spaceSlugs = [
  "lecture-theatre",
  "classroom",
  "boardroom",
  "conference-room",
  "corporate-training-room",
  "control-room",
];
const previewReviews = [
  [
    "Arjun Mehta",
    "Bengaluru, India",
    "Our lecturers used to spend the first few minutes finding the right cable. Now they plug in at the lectern and start teaching.",
  ],
  [
    "Layla Hassan",
    "Dubai, UAE",
    "We wanted a clear view across the table during video calls. The screens sit at the right height and the cables stay out of sight.",
  ],
  [
    "Neha Kulkarni",
    "Pune, India",
    "We switch from presentations to small groups after lunch. Our trainers can rearrange the room themselves with the mobile setup.",
  ],
  [
    "Daniel Lim",
    "Singapore",
    "We replaced the conferencing equipment last week. The service panels let us reach every connection without moving the table.",
  ],
  [
    "Lucy Bennett",
    "London, UK",
    "Our reception team helped choose the kiosk height. Visitors can now check in comfortably, even when the lobby gets busy.",
  ],
  [
    "Rohan Shah",
    "Mumbai, India",
    "The team checked our camera and display measurements before production. Everything lined up when we installed the stand.",
  ],
  [
    "Ananya Rao",
    "Hyderabad, India",
    "Two departments share our display cart. It fits through the classroom doors and the cables stay neatly tucked away in transit.",
  ],
  [
    "James Wilson",
    "Sydney, Australia",
    "The cabinet blends in with the oak wall panels. I especially like that we can still get to the equipment from the front.",
  ],
  [
    "Amara Okafor",
    "Lagos, Nigeria",
    "We tried the lectern in one room first. The controls were easy for visiting speakers to find, so we ordered two more.",
  ],
].map(([credit, location, quote], avatar) => ({
  credit: credit!,
  location,
  quote: quote!,
  role: "",
  rating: 5,
  avatar,
}));

export function generateMetadata() {
  return createWordPressMetadata({ path: routes.home });
}

export default async function HomePage() {
  const [copy, highlights] = await Promise.all([
    getPageSettings("/"),
    getHomeHighlights(),
  ]);
  const illustrative = !highlights.quotes.length;
  const featuredFamilies = (copy.families ?? familySlugs).flatMap((slug) =>
    productFamilies.filter((f) => f.slug === slug),
  );
  const featuredSpaces = (copy.spaces ?? spaceSlugs).flatMap((slug) =>
    spaces.filter((s) => s.slug === slug),
  );
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <HomeHero title={copy.title} description={copy.description} />
      <BrandStrip />
      <WhyOnespace benefits={highlights.benefits} />
      <Collection
        title="Explore our furniture"
        entries={featuredFamilies.map(familyEntry)}
      />
      <Collection
        rooms
        title="Explore by room"
        entries={featuredSpaces.map(roomEntry)}
      />
      <Industries />
      <CompanyStory />
      <ClientReviews
        illustrative={illustrative && process.env.NODE_ENV !== "development"}
        quotes={illustrative ? previewReviews : highlights.quotes}
      />
      <PlanningTools />
      <Suspense
        fallback={
          <div
            className="min-h-72"
            role="status"
            aria-label="Loading latest articles"
          />
        }
      >
        <LatestArticles />
      </Suspense>
      <Partnership />
      <WordPressPageContent path={routes.home} />
      <ProjectCta
        title="Let's plan your space."
        description="Share your room dimensions, equipment list and project timeline for a furniture recommendation and quote."
        primaryAction={{ href: routes.contact, label: "Discuss your project" }}
      />
    </main>
  );
}
