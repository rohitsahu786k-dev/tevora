import Image from "next/image";
import { Suspense } from "react";
import { Accordion } from "@/components/ui/disclosure";
import { networkFaqs } from "@/content/partner-network";
import { PartnerEnquiryForm } from "./partner-enquiry-form";

export function PartnerApplicationSection() {
  return (
    <section id="partner-application" className="scroll-mt-24 pb-12 lg:pb-20">
      <div className="border-line mx-auto grid w-[90%] overflow-hidden rounded-3xl border bg-white shadow-[0_18px_55px_#102f2609] lg:grid-cols-[.85fr_1.15fr]">
        <div className="bg-brand-950 relative isolate hidden items-end overflow-hidden p-10 text-white lg:flex xl:p-14">
          <Image
            src="/media/spaces/generated/boardroom.png"
            alt=""
            fill
            sizes="(min-width: 1024px) 100vw, 0px"
            className="absolute inset-0 -z-20 object-cover"
          />
          <div className="from-brand-950 via-brand-950/60 absolute inset-0 -z-10 bg-gradient-to-t to-transparent to-65%" />
          <p className="max-w-md text-2xl leading-snug tracking-tight xl:text-3xl">
            We welcome dealers, distributors, integrators and design teams in
            India and abroad.
          </p>
        </div>
        <div className="min-w-0 px-5 py-5 sm:p-9 xl:p-11">
          <h2 className="mb-4 text-2xl font-semibold tracking-tight sm:text-3xl lg:mb-0">
            Partner enquiry
          </h2>
          <p className="text-ink-muted mt-2 mb-6 text-sm leading-relaxed">
            Tell us about your company and the work you’d like to do together.
          </p>
          <Suspense fallback={<p role="status">Loading partner enquiry…</p>}>
            <PartnerEnquiryForm />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

export function PartnerNetworkFaq() {
  return (
    <section className="bg-white">
      <div className="mx-auto grid w-[90%] gap-5 py-9 lg:grid-cols-[.85fr_1.15fr] lg:gap-12 lg:py-14">
        <h2 className="text-3xl font-semibold tracking-tight lg:text-4xl">
          Partnership FAQs
        </h2>
        <Accordion items={[networkFaqs[0], networkFaqs[2], networkFaqs[5]]} />
      </div>
    </section>
  );
}
