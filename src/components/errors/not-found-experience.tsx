import Image from "next/image";
import Link from "@/components/navigation/page-link";
import { ArrowLeft } from "lucide-react";
import { PrimaryButton } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export function NotFoundExperience() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative isolate grid min-h-[calc(100svh_-_5rem)] place-items-center overflow-hidden bg-brand-950 px-5 py-20 text-center text-white outline-none"
    >
      <Image
        src="/images/09_Public_and_Interactive_Spaces/01_golden_daylight_civic_atrium.webp"
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-20 object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(10,22,19,.85),rgba(10,22,19,.57))]"
      />
      <div>
        <h1>
          <span className="block text-[clamp(6rem,18vw,15rem)] leading-[.82] font-semibold tracking-[-.08em]">
            404
          </span>{" "}
          <span className="mt-5 block text-xl font-medium md:text-3xl">
            Page not found
          </span>
        </h1>
        <PrimaryButton
          asChild
          className="mt-8 border-white! bg-white! text-[#10201d]! hover:bg-emerald-100!"
        >
          <Link href={routes.home}>
            <ArrowLeft aria-hidden className="size-4" />
            Back to home
          </Link>
        </PrimaryButton>
      </div>
    </main>
  );
}
