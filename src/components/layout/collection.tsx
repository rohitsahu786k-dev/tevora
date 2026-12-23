import Image from "next/image";
import { companyPhoto } from "@/config/brand";
import Link from "@/components/navigation/page-link";
import { SecondaryButton } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
import { familyEntry, roomEntry } from "@/components/sectors/sector-gallery";
import { routes } from "@/lib/routes";

export function Collection({
  rooms = false,
  title,
  entries,
}: {
  rooms?: boolean;
  title: string;
  entries: ReturnType<typeof familyEntry | typeof roomEntry>[];
}) {
  if (!entries.length) return null;
  return (
    <section
      id={rooms ? "spaces" : "families"}
      className={rooms ? "bg-white" : "bg-[#f5f6f4]"}
    >
      <div className="mx-auto w-[90%] py-16 lg:py-24">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="type-eyebrow text-accent mb-3">
              {rooms ? "Room guide" : "Product families"}
            </p>
            <h2 className="text-brand-900 text-[clamp(2rem,4vw,4.5rem)] leading-tight font-semibold tracking-[-.055em]">
              {title}
            </h2>
          </div>
          <SecondaryButton asChild>
            <Link href={rooms ? routes.spaces : routes.products}>
              All {rooms ? "spaces" : "products"} <ArrowUpRight size={17} />
            </Link>
          </SecondaryButton>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative isolate flex flex-col justify-end overflow-hidden rounded-2xl ${rooms ? "bg-brand-900 aspect-[1.45] text-white" : "text-brand-900 bg-white"}`}
            >
              {item.image && (
                <div
                  className={
                    rooms
                      ? "absolute inset-0 -z-10"
                      : "relative mx-5 mt-6 aspect-[1.8] overflow-hidden"
                  }
                >
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 90vw"
                    className={`group-hover:scale-105 motion-safe:transition-transform motion-safe:duration-500 ${rooms ? "object-cover" : "object-contain"}`}
                  />
                </div>
              )}
              <div
                className={`flex items-center justify-between gap-3 p-6 ${rooms ? "bg-linear-to-t from-black/90 to-transparent pt-20" : ""}`}
              >
                <h3 className="text-xl leading-tight font-semibold tracking-tight xl:text-2xl">
                  {item.name}
                </h3>
                <ArrowUpRight className="shrink-0" size={21} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CompanyStory({ full = false }: { full?: boolean }) {
  if (!full) {
    return (
      <section className="mx-auto w-[90%] py-14 lg:py-20">
        <Image
          src={companyPhoto.src}
          alt={companyPhoto.alt}
          width={1600}
          height={900}
          sizes="90vw"
          quality={78}
          className="aspect-video w-full rounded-2xl object-cover object-[center_27%] md:aspect-[5/2] xl:aspect-[3/1]"
        />
        <div className="mt-7 grid gap-5 lg:mt-11 lg:grid-cols-2 lg:gap-[7%]">
          <div>
            <p className="type-eyebrow text-accent mb-3">Our parent company</p>
            <h2 className="text-[clamp(2.25rem,4vw,5rem)] leading-[1.06] font-semibold tracking-[-.055em]">
              Part of OnePWS
            </h2>
          </div>
          <div>
            <p className="text-ink-muted max-w-2xl leading-relaxed lg:text-lg">
              OnePWS has designed control rooms and operator consoles since
              2006. Our team in Udaipur brings that experience to the furniture
              we design for classrooms, meeting spaces and technical operations.
            </p>
            <SecondaryButton asChild className="mt-6">
              <Link href={routes.company}>
                About ONESPACE <ArrowUpRight size={18} />
              </Link>
            </SecondaryButton>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-brand-950 text-white">
      <div className="mx-auto grid w-[90%] items-center gap-10 py-16 lg:grid-cols-2 lg:gap-[7%] lg:py-24">
        <div className="relative aspect-video overflow-hidden rounded-2xl">
          <Image
            src="/media/spaces/generated/control-room.png"
            fill
            sizes="(min-width:1024px) 43vw,90vw"
            alt="Control room concept with operator consoles facing a shared video wall"
            className="object-cover"
          />
        </div>
        <div>
          <p className="type-eyebrow mb-5 text-[#beefd9]">Our origins</p>
          <h2 className="text-[clamp(2.4rem,4.6vw,5.5rem)] leading-[1.05] font-semibold tracking-[-.055em]">
            Our roots in control rooms
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
            OnePWS began in 2006 with a team of 14. Based in Udaipur, Rajasthan,
            our parent company designs and builds control rooms and operator
            consoles for industries including power, transport and security.
          </p>

          <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/80">
            In a control room, a screen can block a colleague’s view, and a
            poorly placed control can mean a repeated stretch throughout a
            shift. That attention to posture, reach and visibility shapes how
            ONESPACE approaches every room.
          </p>
          <SecondaryButton asChild inverse className="mt-7">
            <Link href="https://onepws.com/about-onepws/">
              Visit OnePWS
              <ArrowUpRight size={18} />
            </Link>
          </SecondaryButton>
        </div>
      </div>
    </section>
  );
}
