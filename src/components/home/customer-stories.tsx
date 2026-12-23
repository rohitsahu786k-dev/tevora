"use client";

import Image from "next/image";
import portraits from "./review-preview.webp";
import { Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./customer-stories.module.css";

type Testimonial = {
  credit: string;
  role: string;
  location?: string;
  quote: string;
  image?: string | null;
  alt?: string;
  avatar?: number;
  rating?: number;
};

function ReviewCard({ review }: { review: Testimonial }) {
  const { avatar, credit, image, rating } = review;
  return (
    <figure className="flex h-full min-w-0 flex-col rounded-[1.25rem] p-6 text-left wrap-anywhere xl:p-7">
      <figcaption className="flex items-center gap-3.5">
        <span
          className="bg-accent-light text-brand-700 grid size-12 shrink-0 place-items-center overflow-hidden rounded-full shadow-sm ring-2 ring-white/90"
          style={
            avatar === undefined
              ? undefined
              : {
                  backgroundImage: `url(${portraits.src})`,
                  backgroundSize: "300% 300%",
                  backgroundPosition: `${(avatar % 3) * 50}% ${Math.floor(avatar / 3) * 50}%`,
                }
          }
        >
          {image ? (
            <Image
              width={96}
              height={96}
              className="size-12 object-cover"
              src={image}
              alt={review.alt || ""}
            />
          ) : avatar === undefined ? (
            credit[0]
          ) : null}
        </span>
        <div>
          <strong translate="no" className="text-lg tracking-tight">
            {credit}
          </strong>
          <p className="text-ink-muted text-sm">
            {[review.role, review.location].filter(Boolean).join(" · ")}
          </p>
        </div>
      </figcaption>
      <blockquote className="text-brand-800 mt-5 mb-6 flex-1 text-base leading-relaxed">
        {review.quote}
      </blockquote>
      {rating && (
        <div
          role="img"
          aria-label={`${rating} out of 5 stars`}
          className="border-brand-900/10 flex gap-1 border-t pt-4"
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              aria-hidden
              size={17}
              strokeWidth={0}
              fill={n <= rating ? "var(--brand-accent)" : "var(--border)"}
            />
          ))}
        </div>
      )}
    </figure>
  );
}

const cardTime = 10500;

function ReviewRow({
  reviews,
  paused,
  staggered,
  paired,
  seek,
  columns,
}: {
  reviews: Testimonial[];
  paused: boolean;
  staggered: boolean;
  paired: boolean;
  seek: number;
  columns: number;
}) {
  const track = useRef<HTMLDivElement>(null);
  const motion = useRef<Animation | null>(null);
  const moving = reviews.length > columns || paired;
  const previousSeek = useRef(seek);
  const duration = reviews.length * cardTime;
  useEffect(() => {
    if (!moving || !track.current) return;
    // A third copy covers the staggered right edge as the loop restarts.
    const animation = track.current.animate(
      [
        { transform: "translate3d(0,0,0)" },
        { transform: "translate3d(-33.3333333333%,0,0)" },
      ],
      {
        duration,
        iterations: Infinity,
        easing: "linear",
        direction: staggered ? "normal" : "reverse",
      },
    );
    motion.current = animation;
    return () => {
      animation.cancel();
      motion.current = null;
    };
  }, [moving, duration, staggered]);
  useEffect(() => {
    const animation = motion.current;
    if (!animation) return;
    if (paused) animation.pause();
    else animation.play();
  }, [paused, moving, duration, staggered]);
  useEffect(() => {
    const delta = seek - previousSeek.current;
    previousSeek.current = seek;
    const animation = motion.current;
    if (animation && delta)
      animation.currentTime =
        (Number(animation.currentTime) + delta * cardTime + duration) %
        duration;
  }, [seek, duration]);
  return (
    <div className={staggered ? styles.offset : undefined}>
      <div ref={track} className={moving ? styles.track : styles.still}>
        {Array.from({ length: moving ? 3 : 1 }, (_, copy) => (
          <div className={styles.group} key={copy} aria-hidden={copy > 0}>
            {reviews.map((review, i) => (
              <ReviewCard key={i} review={review} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ClientReviews({
  quotes,
  illustrative = false,
}: {
  quotes: Testimonial[];
  illustrative?: boolean;
}) {
  const [columns, setColumns] = useState(4);
  const [hover, setHover] = useState(false);
  const [touching, setTouching] = useState(false);
  const [seek, setSeek] = useState(0);
  const start = useRef<number | null>(null);
  useEffect(() => {
    function resize() {
      setColumns(
        window.innerWidth >= 1024 ? 4 : window.innerWidth >= 640 ? 2 : 1,
      );
    }
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  const count = quotes.length;
  if (!count) return null;
  const split = count >= 8 ? Math.ceil(count / 2) : count;
  const moving = count > columns;
  const stopped = hover || touching;
  const jump = (step: number) => setSeek((value) => value + step);
  return (
    <section
      id="client-reviews"
      aria-label={
        illustrative ? "Illustrative reviews" : "Customer testimonials"
      }
      aria-roledescription="carousel"
      className={styles.section}
      tabIndex={moving ? 0 : undefined}
      onKeyDown={(e) => {
        if (!moving) return;
        if (e.key === "ArrowRight") jump(1);
        if (e.key === "ArrowLeft") jump(-1);
      }}
      onTouchStart={(e) => {
        setTouching(true);
        start.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchCancel={() => setTouching(false)}
      onTouchEnd={(e) => {
        setTouching(false);
        const end = e.changedTouches[0]?.clientX;
        if (
          moving &&
          start.current !== null &&
          end !== undefined &&
          Math.abs(end - start.current) > 55
        )
          jump(end < start.current ? 1 : -1);
        start.current = null;
      }}
    >
      <header className="site-content text-center">
        <span className="bg-accent inline-block rounded-full px-4 py-1 text-xs tracking-wider text-white uppercase">
          Testimonials
        </span>
        <h2 className="mt-4 text-[clamp(2.2rem,4.5vw,4.5rem)] leading-[1.06] tracking-[-.045em]">
          {illustrative ? (
            <>
              Illustrative <span className="text-accent">reviews</span>
            </>
          ) : (
            <>
              What customers say
              <br /> about <span className="text-accent">ONESPACE</span>
            </>
          )}
        </h2>
        {illustrative && (
          <p className="text-ink-muted mt-3 text-sm">
            These examples use fictional names, portraits and ratings.
          </p>
        )}
      </header>
      <div
        className={styles.rows}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setHover(true);
        }}
        onPointerLeave={() => setHover(false)}
      >
        <ReviewRow
          reviews={quotes.slice(0, split)}
          paused={stopped}
          paired={split < count}
          staggered={false}
          seek={seek}
          columns={columns}
        />
        {split < count && (
          <ReviewRow
            reviews={quotes.slice(split)}
            paused={stopped}
            paired
            staggered
            seek={seek}
            columns={columns}
          />
        )}
      </div>
    </section>
  );
}
