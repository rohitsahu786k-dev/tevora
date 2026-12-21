import Link from "next/link";
import { PrimaryButton, SecondaryButton } from "@/components/ui/button";
import { ArrowUpRight, Box } from "lucide-react";
import { QuoteRequestTrigger } from "@/components/products/quote-request-modal";
import styles from "@/components/motion/showroom.module.css";
import { ProductAngles } from "./product-angles";
import { ProjectCta } from "@/components/layout/project-cta";
export function Contact({ name }: { name: string }) {
  return (
    <ProjectCta
      title="Plan your"
      accent={`${name} project`}
      description={`Send your room dimensions and equipment list for a ${name} layout and an itemised quote.`}
    />
  );
}
export function Banner({
  views,
  name,
  image,
  alt,
  family,
  interactive,
  cutout,
  summary,
}: {
  name: string;
  image: string;
  alt: string;
  family: string;
  interactive: boolean;
  cutout?: string;
  summary: string;
  views: Record<string, string>;
}) {
  return (
    <section
      id="product-banner"
      aria-label={name}
      className={styles.stage + " " + styles.detail}
    >
      <div className={styles.grid}>
        <div className={styles.copy}>
          <Link href="/products" className={styles.label}>
            {family}
          </Link>
          <h1 className={name.length > 7 ? styles.custom : styles.name}>
            {name}
          </h1>
          <p className={styles.text}>{summary}</p>
          <div className={styles.actions}>
            <PrimaryButton asChild inverse>
              <QuoteRequestTrigger>
                Request a quote <ArrowUpRight size={17} />
              </QuoteRequestTrigger>
            </PrimaryButton>
            {interactive ? (
              <SecondaryButton asChild inverse>
                <Link href="#design">
                  <Box size={18} />
                  View in 3D
                </Link>
              </SecondaryButton>
            ) : (
              <SecondaryButton asChild inverse>
                <Link href="#specs">Specifications</Link>
              </SecondaryButton>
            )}
          </div>
        </div>
        <ProductAngles
          name={name}
          views={views}
          cutout={cutout}
          image={image}
          alt={alt}
        />
      </div>
    </section>
  );
}
