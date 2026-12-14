import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Factory,
  Headphones,
  Mail,
  MapPin,
  Megaphone,
  Phone,
} from "lucide-react";
import { QuickContactForm } from "@/components/contact/quick-contact-form";
import { EditorialHero } from "@/components/layout/editorial-hero";
import { Container, Eyebrow } from "@/components/ui/system";
import { createWordPressMetadata } from "@/lib/seo/wordpress-metadata";
import { routes } from "@/lib/routes";

const address =
  "Plot No. B-438, Road No. 18A, BIA Kaladwas, Udaipur, Rajasthan, India – 313003";
const mapUrl =
  "https://www.google.com/maps/search/?api=1&query=Plot+No+B-438+Road+No+18A+BIA+Kaladwas+Udaipur+Rajasthan+313003+India";

const contacts = [
  {
    label: "Sales enquiries",
    value: "+91 90012 13111",
    href: "tel:+919001213111",
    icon: Phone,
  },
  {
    label: "Marketing enquiries",
    value: "+91 92518 59361",
    href: "tel:+919251859361",
    icon: Megaphone,
  },
  {
    label: "Toll-free",
    value: "1800 889 6997",
    href: "tel:18008896997",
    icon: Headphones,
  },
  {
    label: "Email us",
    value: "marketing@onesapce.com",
    href: "mailto:marketing@onesapce.com",
    icon: Mail,
  },
];

const locations = [
  { title: "Head Office", icon: Building2 },
  { title: "Manufacturing Unit", icon: Factory },
];

export function generateMetadata() {
  return createWordPressMetadata({
    title: "Contact Us",
    description:
      "Contact ONE SPACE LLP for technology furniture, project enquiries, sales and marketing in Udaipur, Rajasthan.",
    path: routes.contact,
  });
}

export default function ContactPage() {
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <EditorialHero
        eyebrow="Contact us / ONE SPACE LLP"
        headingId="contact-title"
        title={
          <>
            Let&apos;s talk
            <br />
            <span className="text-ink-muted">spaces.</span>
          </>
        }
        description={
          <p>
            Planning a new workspace or looking for technology-integrated
            furniture? Share your requirements with us. We&apos;re here to help
            bring your project to life.
          </p>
        }
      />

      <section aria-label="Contact options" className="pb-14 md:pb-20">
        <Container>
          <div className="grid items-stretch gap-5 lg:grid-cols-[1.08fr_.92fr]">
            <div className="border-line bg-surface rounded-[20px] border p-6 md:p-9">
              <h2 className="type-h3">Tell us about your project.</h2>
              <p className="type-body-sm text-ink-muted mt-2">
                Fill in your details and tell us what you&apos;re looking for.
              </p>
              <QuickContactForm />
            </div>

            <aside className="bg-brand-950 relative overflow-hidden rounded-[20px] p-6 text-white md:p-9">
              <div
                aria-hidden
                className="absolute -top-24 -right-20 size-80 rotate-[-24deg] [background-image:linear-gradient(rgba(110,231,183,.9)_1px,transparent_1px),linear-gradient(90deg,rgba(110,231,183,.9)_1px,transparent_1px)] [mask-image:radial-gradient(black,transparent_70%)] [background-size:25px_25px] opacity-10"
              />
              <div className="relative flex h-full flex-col">
                <Eyebrow className="text-emerald-300">Direct contact</Eyebrow>
                <h2 className="mt-5 text-4xl leading-[1.05] font-semibold tracking-[-.045em]">
                  Connect with
                  <br />
                  the right team.
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-6 text-white/65">
                  Get in touch for product details, project requirements or
                  business enquiries.
                </p>
                <div className="mt-7">
                  {contacts.map(({ label, value, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      className="group flex items-center gap-3 border-t border-white/15 py-4 last:border-b hover:text-emerald-300"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-[10px] border border-white/20 text-emerald-300">
                        <Icon aria-hidden className="size-[18px]" />
                      </span>
                      <span className="min-w-0">
                        <small className="block text-[11px] text-white/55">
                          {label}
                        </small>
                        <strong className="block text-base font-semibold break-words">
                          {value}
                        </strong>
                      </span>
                      <ArrowUpRight
                        aria-hidden
                        className="ml-auto size-4 shrink-0 text-white/45 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </a>
                  ))}
                </div>
                <div className="mt-auto flex items-center gap-2 pt-7 text-xs text-white/60">
                  <span className="size-2 rounded-full bg-emerald-300" />
                  Based in Udaipur, Rajasthan, India
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      <section className="pb-16 md:pb-24" aria-labelledby="location-title">
        <Container>
          <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Eyebrow>Our location</Eyebrow>
              <h2 id="location-title" className="type-section mt-3">
                Find us in Udaipur.
              </h2>
            </div>
            <p className="type-body-sm text-ink-muted">
              Head office &amp; manufacturing unit
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1.12fr]">
            {locations.map(({ title, icon: Icon }) => (
              <article
                key={title}
                className="border-line bg-surface flex min-h-64 flex-col items-start rounded-[20px] border p-7"
              >
                <span className="border-line bg-accent-light text-brand-900 grid size-10 place-items-center rounded-[10px] border">
                  <Icon aria-hidden className="size-[18px]" />
                </span>
                <h3 className="type-h4 mt-5">{title}</h3>
                <p className="type-body-sm text-ink-muted mt-2 max-w-xs">
                  {address}
                </p>
                <Link
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="motion-link mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-bold"
                >
                  Get directions{" "}
                  <ArrowUpRight aria-hidden className="size-3.5" />
                </Link>
              </article>
            ))}

            <div className="border-line relative min-h-72 overflow-hidden rounded-[20px] border md:col-span-2 xl:col-span-1 xl:min-h-0">
              <iframe
                title="Map of BIA Kaladwas, Udaipur"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src="https://maps.google.com/maps?q=BIA%20Kaladwas%20Udaipur%20Rajasthan%20313003%20India&t=&z=14&ie=UTF8&iwloc=&output=embed"
                className="absolute inset-0 h-full w-full border-0"
              />
              <Link
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-surface absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-lg px-4 py-3 text-xs font-bold shadow-lg"
              >
                <MapPin aria-hidden className="text-accent size-4" />
                Open in Google Maps
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
