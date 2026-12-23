import Image from "next/image";
import Link from "@/components/navigation/page-link";
import { ArrowRight } from "lucide-react";
import {
  Breadcrumbs,
  type BreadcrumbItem,
} from "@/components/navigation/breadcrumbs";
import { PrimaryButton } from "@/components/ui/button";
import { Container, Eyebrow } from "@/components/ui/system";
import { routes } from "@/lib/routes";

export function SpaceSectorHero({
  image,
  breadcrumbs,
  eyebrow,
  title,
  summary,
}: {
  image: { src: string; alt: string };
  breadcrumbs: BreadcrumbItem[];
  eyebrow: string;
  title: string;
  summary: string;
}) {
  return (
    <section className="bg-brand-950 relative overflow-hidden text-white">
      <Image
        src={image.src}
        alt={image.alt}
        fill
        priority
        quality={78}
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,22,19,.66),rgba(10,22,19,.38)_27%,rgba(10,22,19,.9))] md:bg-[linear-gradient(90deg,rgba(10,22,19,.9)_0%,rgba(10,22,19,.68)_42%,rgba(10,22,19,.12)_82%)]" />
      <Container className="relative flex min-h-[56svh] flex-col justify-between gap-10 py-8 md:min-h-[50vh] md:gap-4 md:py-[clamp(1rem,3vh,2.5rem)]">
        <div className="[&_a:hover]:text-white [&_ol]:text-white/65 [&_span]:text-white">
          <Breadcrumbs items={breadcrumbs} />
        </div>
        <div className="max-w-4xl">
          <Eyebrow className="text-emerald-300">{eyebrow}</Eyebrow>
          <h1 className="type-h1 mt-3 text-balance md:text-[clamp(2.5rem,min(5vw,7vh),4.75rem)]!">
            {title}
          </h1>
          <p className="type-body-lg mt-3 max-w-3xl text-white/85 md:text-[clamp(1rem,2.2vh,1.35rem)]!">
            {summary}
          </p>
          <PrimaryButton
            asChild
            className="text-brand-950! hover:border-accent hover:bg-accent! mt-5 self-start border-white bg-white! hover:text-white!"
          >
            <Link href={routes.contact}>
              Discuss Your Project <ArrowRight aria-hidden className="size-4" />
            </Link>
          </PrimaryButton>
        </div>
      </Container>
    </section>
  );
}
