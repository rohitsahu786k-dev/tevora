import Link from "next/link";
import { ArrowRight, Compass, Home, LayoutGrid, Search } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";

type NotFoundLink = {
  href: string;
  label: string;
  description: string;
};

export function NotFoundExperience({ links }: { links: NotFoundLink[] }) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative isolate min-h-[calc(100svh-5rem)] overflow-hidden bg-[#f5f4ef] text-[#111816] outline-none"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-20 [background-image:linear-gradient(rgb(17_24_22/.045)_1px,transparent_1px),linear-gradient(90deg,rgb(17_24_22/.045)_1px,transparent_1px)] [background-size:48px_48px] opacity-50"
      />
      <div
        aria-hidden
        className="absolute -top-32 right-[-12rem] -z-10 size-[42rem] rounded-full bg-[radial-gradient(circle,rgb(47_121_104/.16),transparent_68%)]"
      />

      <div className="site-content grid min-h-[calc(100svh-5rem)] items-center gap-12 py-16 lg:grid-cols-12 lg:py-24">
        <section className="lg:col-span-6">
          <div className="flex items-center gap-3 text-xs font-semibold tracking-[.16em] text-[#2f7968] uppercase">
            <Compass aria-hidden className="size-4" /> Route not found / 404
          </div>
          <h1 className="mt-7 max-w-3xl text-[clamp(3.6rem,7.2vw,7.5rem)] leading-[.86] font-semibold tracking-[-.075em] text-balance">
            This space is
            <br />
            <span className="text-[#66706c]">off the plan.</span>
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-8 text-[#5c6460]">
            The page may have moved, the address may be incomplete, or this part
            of the site has not been built yet.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/"
              className="group inline-flex min-h-12 items-center gap-5 rounded-full bg-[#111816] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#2f7968]"
            >
              <Home aria-hidden className="size-4" /> Return home
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="/products"
              className="inline-flex min-h-12 items-center gap-3 rounded-full border border-black/20 px-6 text-sm font-semibold transition-colors hover:border-[#2f7968] hover:text-[#2f7968]"
            >
              <LayoutGrid aria-hidden className="size-4" /> Browse products
            </Link>
          </div>
        </section>

        <aside className="relative lg:col-span-6" aria-label="Suggested pages">
          <div className="relative overflow-hidden rounded-[2rem] border border-black/[.08] bg-[#10201d] p-6 text-white shadow-[0_35px_90px_rgb(16_32_29/.18)] md:p-9">
            <div
              aria-hidden
              className="absolute inset-0 [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:32px_32px] opacity-[.08]"
            />
            <div className="relative">
              <div className="flex items-start justify-between gap-6">
                <BrandLogo variant="light" className="w-40" />
                <span className="font-mono text-[clamp(4.5rem,10vw,8rem)] leading-none font-semibold tracking-[-.08em] text-emerald-300/80">
                  404
                </span>
              </div>
              <div className="mt-12 flex items-center gap-3 border-b border-white/15 pb-5">
                <span className="grid size-10 place-items-center rounded-full border border-white/15 text-emerald-300">
                  <Search aria-hidden className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Choose another route</p>
                  <p className="mt-1 text-xs text-white/50">
                    Useful places to continue exploring
                  </p>
                </div>
              </div>
              <nav className="divide-y divide-white/10">
                {links.map((item, index) => (
                  <Link
                    key={item.href}
                    href={item.href as never}
                    className="group grid grid-cols-[2rem_1fr_auto] items-center gap-3 py-5"
                  >
                    <span className="font-mono text-xs text-emerald-300/70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <strong className="block text-sm font-semibold">
                        {item.label}
                      </strong>
                      <span className="mt-1 block text-xs leading-5 text-white/50">
                        {item.description}
                      </span>
                    </span>
                    <ArrowRight
                      aria-hidden
                      className="size-4 text-white/40 transition-transform group-hover:translate-x-1 group-hover:text-emerald-300"
                    />
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
