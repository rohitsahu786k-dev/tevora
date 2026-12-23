"use client";

import Image from "next/image";
import Link from "@/components/navigation/page-link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="bg-brand-950 relative isolate grid min-h-[calc(100svh_-_5rem)] place-items-center overflow-hidden px-5 py-20 text-center text-white outline-none"
    >
      <Image
        src="/images/09_Public_and_Interactive_Spaces/01_golden_daylight_civic_atrium.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(10,22,19,.88),rgba(10,22,19,.62))]"
      />

      <div className="max-w-2xl">
        <p className="text-[clamp(6rem,18vw,15rem)] leading-[.82] font-semibold tracking-[-.08em]">
          500
        </p>
        <h1 className="mt-6 text-2xl font-medium md:text-4xl">
          Something went wrong
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-white/70 md:text-lg">
          We couldn&apos;t load this page. Try again, or return home and
          continue exploring.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <PrimaryButton
            type="button"
            onClick={reset}
            className="border-white! bg-white! text-[#10201d]! hover:bg-emerald-100!"
          >
            <RotateCcw aria-hidden className="size-4" />
            Try again
          </PrimaryButton>
          <SecondaryButton
            asChild
            className="border-white/50! text-white! hover:border-white! hover:bg-white! hover:text-[#10201d]!"
          >
            <Link href={routes.home}>
              <ArrowLeft aria-hidden className="size-4" />
              Back to home
            </Link>
          </SecondaryButton>
        </div>
      </div>
    </main>
  );
}
