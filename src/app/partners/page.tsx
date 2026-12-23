import {
  PartnerApplicationSection,
  PartnerNetworkFaq,
} from "@/components/partners/partner-network-sections";
import { routes } from "@/lib/routes";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";

export function generateMetadata() {
  return createWordPressMetadata({
    title: "Partner Network",
    description:
      "Apply to join ONESPACE's network of AV integrators, consultants, dealers, distributors and project specialists.",
    path: routes.partners,
  });
}

export default function PartnersPage() {
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <PartnerApplicationSection />
      <PartnerNetworkFaq />
    </main>
  );
}
