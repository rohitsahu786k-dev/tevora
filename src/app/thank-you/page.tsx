import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import receipt from "./enquiry-received.svg";
import { getConfirmationContent } from "@/lib/cms/thank-you";
import Image from "next/image";
import Link from "@/components/navigation/page-link";
import { ArrowUpRight, Check } from "lucide-react";

export const generateMetadata = () =>
  createWordPressMetadata({
    title: "Thank you",
    description: "Your enquiry has been received.",
    path: "/thank-you",
    noIndex: true,
  });
export const revalidate = 60;
export default async function ThankYou() {
  const content = await getConfirmationContent();
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="bg-[#f4f7f5] px-[5%] pt-8 pb-14 outline-none lg:py-16"
    >
      <section className="mx-auto grid max-w-[1320px] overflow-hidden rounded-[24px] bg-white shadow-[0_18px_70px_#12382a0e] md:grid-cols-[1.1fr_1fr]">
        <div className="self-center p-6 sm:p-12 lg:p-20">
          <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.14em] text-[#246d5d] uppercase">
            <span className="grid size-10 place-items-center rounded-full bg-[#dcf6ec]">
              <Check aria-hidden size={21} />
            </span>
            {content.badge}
          </div>
          <h1 className="mt-7 text-[clamp(3rem,6vw,6rem)] leading-none font-semibold tracking-[-0.07em] text-[#16322b]">
            {content.heading.replace(/\.$/, "")}
            {content.heading.endsWith(".") && (
              <span className="text-[#2c9178]">.</span>
            )}
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed whitespace-pre-line text-[#415953]">
            {content.message}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-5">
            <Link
              href="/products"
              className="inline-flex items-center gap-4 rounded-lg bg-[#15372e] px-5 py-4 font-medium text-white hover:bg-[#236651]"
            >
              {content.primary} <ArrowUpRight aria-hidden size={18} />
            </Link>
            <Link
              href="/"
              className="py-3 font-medium underline underline-offset-4"
            >
              {content.secondary}
            </Link>
          </div>
        </div>
        <div className="relative min-h-60 overflow-hidden bg-[radial-gradient(ellipse_at_52%_40%,#327b67,#153f36_64%,#0b2824)] sm:min-h-80">
          <Image
            src={content.image || receipt}
            alt={content.alt}
            fill
            unoptimized
            priority
            className="object-contain"
          />
        </div>
      </section>
    </main>
  );
}
