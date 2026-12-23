import Link from "@/components/navigation/page-link";
import { ArrowRight } from "lucide-react";
import { ProjectCta } from "@/components/layout/project-cta";
import { PrimaryButton, SecondaryButton } from "@/components/ui/button";
import type { ModelImageMap } from "../selected-model-preview";
import type { ShowcaseImage } from "./types";
import { QuoteRequestTrigger } from "@/components/products/quote-request-modal";

/**
 * Closing conversion CTA for showcase pages. Uses the shared project CTA
 * banner; the quote button opens the quote request modal.
 */
export function FinalCta({
  productName,
  configureHref,
}: {
  productName: string;
  configureHref?: string;
  /** Accepted for caller compatibility; the shared banner has no media slot. */
  productSlug?: string;
  image?: ShowcaseImage | null;
  imagesByModel?: ModelImageMap;
  defaultModelId?: string | null;
}) {
  return (
    <ProjectCta
      title="Bring"
      accent={`${productName} into your next project.`}
      description="Share your room, equipment list and timeline. The ONESPACE team will recommend the right configuration and prepare a quote."
      actions={
        <>
          <PrimaryButton
            asChild
            className="shrink-0 max-md:w-full lg:px-7 lg:py-5 lg:text-base"
          >
            <QuoteRequestTrigger>
              Request a quote <ArrowRight aria-hidden size={19} />
            </QuoteRequestTrigger>
          </PrimaryButton>
          {configureHref && (
            <SecondaryButton
              asChild
              className="shrink-0 max-md:w-full lg:px-7 lg:py-5 lg:text-base"
            >
              <Link href={configureHref as never}>Configure</Link>
            </SecondaryButton>
          )}
        </>
      }
    />
  );
}
