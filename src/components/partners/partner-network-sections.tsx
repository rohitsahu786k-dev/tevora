import Image from "next/image";
import { Suspense } from "react";
import { Accordion } from "@/components/ui/disclosure";
import { networkFaqs } from "@/content/partner-network";
import { getPageSettings } from "@/lib/cms/page-settings";
import { PartnerEnquiryForm } from "./partner-enquiry-form";

export async function PartnerApplicationSection() {
  const copy = await getPageSettings("/partners");
  return (
    <section
      id="partner-application"
      className="scroll-mt-24 bg-[#f3f6f4] px-[5%] py-4 md:py-10 lg:py-14"
    >
      <div className="border-line mx-auto grid max-w-[1376px] overflow-hidden rounded-3xl border bg-white shadow-[0_18px_55px_#102f2609] lg:grid-cols-[.85fr_1.15fr]">
        <header className="bg-brand-950 relative isolate flex flex-col overflow-hidden px-5 py-5 text-white sm:p-10 lg:p-[clamp(2rem,3.5vw,4rem)]">
          <div className="absolute inset-x-0 bottom-0 -z-10 hidden h-[62%] lg:block">
            <Image
              src="/media/spaces/generated/boardroom.png"
              alt=""
              fill
              priority
              sizes="45vw"
              className="object-cover"
            />
            <div className="from-brand-950 via-brand-950/35 absolute inset-0 bg-gradient-to-b to-transparent" />
          </div>
          <p className="type-eyebrow text-emerald-200">
            {copy.eyebrow ?? "ONESPACE partner network"}
          </p>
          <h1 className="mt-3 max-w-xl text-[clamp(2.25rem,4.5vw,4.7rem)] leading-[1.03] font-semibold tracking-[-.055em] text-balance">
            {copy.title ?? (
              <>
                Partner with <span className="text-emerald-200">ONESPACE</span>
              </>
            )}
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85 sm:text-lg">
            {copy.description ??
              "Get drawings and design support for your AV furniture projects."}
          </p>
          <p className="mt-7 hidden max-w-sm border-t border-white/25 pt-5 text-sm leading-relaxed text-white/85 lg:block">
            We welcome dealers, distributors, integrators and design teams in
            India and abroad.
          </p>
        </header>
        <div className="min-w-0 px-5 py-5 sm:p-9 xl:p-11">
          <h2 className="mb-4 text-2xl font-semibold tracking-tight sm:text-3xl lg:mb-0">
            Partner enquiry
          </h2>
          <p className="text-ink-muted mt-2 mb-6 hidden text-sm leading-relaxed lg:block">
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
    <section className="bg-white px-[5%]">
      <div className="mx-auto grid max-w-[1376px] gap-5 py-9 lg:grid-cols-[.85fr_1.15fr] lg:gap-12 lg:py-14">
        <h2 className="text-3xl font-semibold tracking-tight lg:text-4xl">
          Partnership FAQs
        </h2>
        <Accordion items={[networkFaqs[0], networkFaqs[2], networkFaqs[5]]} />
      </div>
    </section>
  );
}
