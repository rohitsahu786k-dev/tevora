import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Container, Eyebrow } from "@/components/ui/system";
import { cn } from "@/lib/utils";

export function HeroStudioImage({
  thumbnail,
  crop,
  src,
  alt,
  style,
}: {
  thumbnail?: boolean;
  crop?: [number, number, number, number, string?];
  src: string;
  alt: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[4/3] w-full bg-white",
        !thumbnail && "lg:aspect-auto lg:h-full lg:min-h-[380px]",
      )}
      style={style}
    >
      {crop ? (
        <div className="[container-type:size] absolute inset-0 grid place-items-center overflow-hidden">
          <div
            className="relative overflow-hidden"
            style={{
              aspectRatio: crop[2] / crop[3],
              width: `min(100%, ${(100 * crop[2]) / crop[3]}cqh)`,
              clipPath: crop[4],
            }}
          >
            <Image
              src={src}
              alt={alt}
              width={1536}
              height={1024}
              sizes={thumbnail ? "640px" : "1536px"}
              className="absolute max-w-none"
              style={{
                width: `${54000 / crop[2]}%`,
                height: `${36000 / crop[3]}%`,
                left: `${(-100 * crop[0]) / crop[2]}%`,
                top: `${(-100 * crop[1]) / crop[3]}%`,
              }}
            />
          </div>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          preload
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-contain object-center"
        />
      )}
    </div>
  );
}

export function InnerPageHero({
  eyebrow,
  title,
  description,
  actions,
  details,
  media,
  breadcrumbs,
  headingId = "inner-page-title",
  mediaAfterTitle,
  layout = "editorial",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  details?: ReactNode;
  media?: ReactNode;
  breadcrumbs?: ReactNode;
  headingId?: string;
  mediaAfterTitle?: boolean;
  layout?: "editorial" | "text" | "studio";
  className?: string;
}) {
  const split = layout === "editorial";
  const studio = layout === "studio";
  const supporting = (
    <>
      {description && (
        <div
          className={cn(
            "type-body-lg text-ink-muted",
            split ? "max-w-md" : "mt-6 max-w-2xl",
            mediaAfterTitle && "max-lg:mt-0",
          )}
        >
          {description}
        </div>
      )}
      {mediaAfterTitle && details && <div className="mt-5">{details}</div>}
      {actions && (
        <div
          className={cn(
            "flex flex-wrap items-center gap-3",
            mediaAfterTitle ? "mt-2" : "mt-8",
          )}
        >
          {actions}
        </div>
      )}
      {!mediaAfterTitle && details && (
        <div className="border-line mt-8 border-t pt-5">{details}</div>
      )}
    </>
  );

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        studio
          ? "border-line border-b bg-white"
          : split
            ? "border-line flex items-center border-t pt-12 pb-10 md:pt-16 md:pb-12 lg:min-h-[24rem] lg:py-14"
            : "py-16 md:py-24",
        className,
      )}
    >
      <Container>
        {breadcrumbs && (
          <div className={studio ? "pt-2" : "pt-4"}>{breadcrumbs}</div>
        )}
        <div
          className={cn(
            "grid",
            studio &&
              "gap-6 lg:min-h-[60svh] lg:grid-cols-2 lg:items-stretch lg:gap-10",
            split &&
              "items-end gap-8 lg:grid-cols-[1.35fr_.65fr] lg:gap-16 xl:gap-24",
          )}
        >
          <div
            className={cn(
              "min-w-0",
              studio && "self-center pt-6 lg:py-6",
              mediaAfterTitle && "max-lg:contents",
            )}
          >
            {eyebrow && (
              <div
                className={cn(
                  "flex items-center gap-5",
                  mediaAfterTitle && "max-lg:pt-3",
                )}
              >
                <Eyebrow className={studio ? "text-brand-900" : undefined}>
                  {eyebrow}
                </Eyebrow>
                {studio && (
                  <span
                    aria-hidden
                    className="bg-brand-900 h-[3px] w-16 rounded-full"
                  />
                )}
              </div>
            )}
            <h1
              id={headingId}
              className={cn(
                "max-w-4xl text-balance",
                mediaAfterTitle
                  ? "text-[clamp(2.5rem,11.8vw,4.5rem)] leading-[1.02] font-semibold tracking-[-0.055em] lg:mt-7 lg:text-[clamp(3.25rem,5.9vw,7rem)]"
                  : studio
                    ? "type-editorial-hero mt-7"
                    : split
                      ? "type-editorial-hero mt-6"
                      : cn("type-h1", eyebrow && "mt-5"),
              )}
            >
              {title}
            </h1>
            {!split &&
              (mediaAfterTitle ? (
                <div className="max-lg:order-last max-lg:pb-6 lg:contents">
                  {supporting}
                </div>
              ) : (
                supporting
              ))}
          </div>
          {split && <div className="min-w-0 pb-1">{supporting}</div>}
          {studio && media && <div className="min-w-0">{media}</div>}
        </div>
      </Container>
    </section>
  );
}
