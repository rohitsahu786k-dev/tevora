import { PrimaryButton, SecondaryButton } from "@/components/ui/button";
import Image from "next/image";
import Link from "@/components/navigation/page-link";
import { ArrowRight, Rotate3d } from "lucide-react";
import {
  QuoteRequestModal,
  QuoteRequestTrigger,
} from "@/components/products/quote-request-modal";
import { SaveButton } from "@/components/products/saved";
import type { Product } from "@/types/content";
import { formatPrice } from "@/lib/products/pricing";

export function ProductOverview({
  product,
  family,
  intro,
  src,
  alt,
  stats,
  interactive,
}: {
  product: Product;
  family: string;
  intro: string;
  src: string;
  alt: string;
  stats: string[][];
  interactive: boolean;
}) {
  const { name, slug } = product;
  return (
    <section
      id="overview"
      aria-labelledby="overview-title"
      className="bg-accent-light/40 text-brand-900"
    >
      <div className="site-content grid items-center gap-y-6 py-12 lg:grid-cols-[44%_53%] lg:justify-between lg:gap-y-8 lg:py-[5vw]">
        <div className="lg:self-end">
          <p className="type-eyebrow text-accent flex items-center gap-3">
            <span aria-hidden className="h-px w-10 bg-current" />
            {family}
          </p>
          <h2
            id="overview-title"
            className="mt-4 text-[clamp(2.1rem,4.3vw,6rem)] leading-[1.06] font-semibold tracking-[-0.055em] wrap-anywhere"
          >
            Inside <em className="text-accent">{name}</em>
            <span className="sr-only"> {family}</span>
          </h2>
          <p className="text-brand-800 mt-4 max-w-[46ch] text-base leading-relaxed lg:text-[clamp(1rem,1.2vw,1.5rem)]">
            {intro}
          </p>
        </div>

        <Link
          href="#gallery"
          aria-label={`View ${name} gallery`}
          className="relative mx-auto block aspect-[3/2] w-full max-w-2xl mix-blend-multiply lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-none"
        >
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(min-width: 1024px) 48vw, (min-width: 768px) 672px, 96vw"
            className="object-contain motion-safe:transition-transform motion-safe:duration-500 motion-safe:hover:scale-[1.03]"
          />
        </Link>
        <div className="lg:col-start-1 lg:self-start">
          <dl className="border-brand-900/15 grid grid-cols-2 gap-x-3 gap-y-5 border-y py-5 xl:grid-cols-4">
            {stats.map(([label, value]) => (
              <div
                key={label}
                className="flex flex-col-reverse justify-end gap-1"
              >
                <dt className="text-brand-800 text-sm leading-snug">{label}</dt>
                <dd className="text-[clamp(1rem,1.3vw,1.5rem)] leading-tight font-semibold tracking-tight">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          {product?.price && (
            <p className="text-accent mt-6 text-3xl font-semibold">
              {formatPrice(product.price)} per unit
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3 [&>button[aria-pressed]]:min-h-12 [&>button[aria-pressed]]:rounded-none [&>button[aria-pressed]]:bg-transparent [&>button[aria-pressed]]:text-sm">
            <PrimaryButton asChild className="max-sm:grow">
              <QuoteRequestTrigger>
                Request a quote <ArrowRight aria-hidden size={16} />
              </QuoteRequestTrigger>
            </PrimaryButton>
            <SaveButton slug={slug} title={name} />
            {interactive && (
              <SecondaryButton asChild>
                <Link href="#design">
                  <Rotate3d aria-hidden size={18} /> Explore in 3D
                </Link>
              </SecondaryButton>
            )}
          </div>
        </div>
      </div>
      <QuoteRequestModal productName={name} />
    </section>
  );
}
