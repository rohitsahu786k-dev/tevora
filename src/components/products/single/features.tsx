"use client";

import { useEffect, useRef, useState } from "react";
import type { ModelViewerElement } from "@google/model-viewer";
import Image from "next/image";
import { Bebas_Neue } from "next/font/google";
import type { BannerModel } from "./banner-models";
import styles from "./features.module.css";

const display = Bebas_Neue({ subsets: ["latin"], weight: "400" });
export function Features({
  model,
  fallbackSrc,
}: {
  model: BannerModel;
  fallbackSrc?: string;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const viewer = useRef<ModelViewerElement>(null);
  const rotation = useRef(0);
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const src = useFallback ? fallbackSrc : model.src;
  const angles = Object.keys(model.views);
  const count = angles.length;

  useEffect(() => {
    const sticky = stage.current!;
    const section = sticky.parentElement!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    let disposed = false;
    let target = 0;
    let previous = 0;

    function animate(time: number) {
      frame = 0;
      if (!visible) return;
      const elapsed = previous ? Math.min(64, time - previous) : 16;
      previous = time;
      const delta = target - rotation.current;
      rotation.current =
        Math.abs(delta) < 0.001
          ? target
          : rotation.current + delta * (1 - Math.exp(-elapsed / 65));
      if (viewer.current?.loaded)
        viewer.current.resetTurntableRotation(rotation.current);
      if (rotation.current !== target) frame = requestAnimationFrame(animate);
    }

    function measure() {
      if (!visible) return;
      // The stage is pinned from its CSS top inset until it reaches the section bottom.
      const rect = section.getBoundingClientRect();
      const inset = parseFloat(getComputedStyle(sticky).top) || 0;
      const travel = Math.max(1, rect.height - sticky.offsetHeight);
      const progress = Math.max(0, Math.min(1, (inset - rect.top) / travel));
      setActive(Math.round(progress * Math.max(0, count - 1)));
      target = progress * 2 * Math.PI;
      if (!frame && !motion.matches) frame = requestAnimationFrame(animate);
    }

    function enableViewer() {
      if (!src || motion.matches) {
        setLive(false);
        setLoaded(false);
      } else if (visible) {
        import("@google/model-viewer")
          .then(() => {
            if (!disposed && !motion.matches) setLive(true);
          })
          .catch(() => {
            if (!disposed) setLive(false);
          });
      }
      measure();
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        enableViewer();
      },
      { rootMargin: "1000px 0px" },
    );
    const resize = new ResizeObserver(measure);
    resize.observe(section);
    observer.observe(section);
    motion.addEventListener("change", enableViewer);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      disposed = true;
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", enableViewer);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [src, count]);

  useEffect(() => {
    const element = viewer.current;
    if (!element || !src) return;
    let timeout: number | undefined;
    const showModel = () => {
      window.clearTimeout(timeout);
      element.resetTurntableRotation(rotation.current);
      setLoaded(true);
    };
    const showRender = () => {
      window.clearTimeout(timeout);
      setLoaded(false);
      if (fallbackSrc && src !== fallbackSrc) setUseFallback(true);
    };
    element.addEventListener("load", showModel);
    element.addEventListener("error", showRender);
    // The studio may already have cached a failed request for the same file.
    // Install both listeners before starting even a cached load.
    if (fallbackSrc && src !== fallbackSrc)
      timeout = window.setTimeout(showRender, 12000);
    element.src = src;
    if (element.loaded) showModel();
    return () => {
      window.clearTimeout(timeout);
      element.removeEventListener("load", showModel);
      element.removeEventListener("error", showRender);
    };
  }, [live, src, fallbackSrc]);

  const view = angles[active];
  const features = model.features;
  return (
    <section
      id="features"
      aria-label={model.name + " features"}
      className={styles.features}
    >
      <div className={styles.stage} ref={stage}>
        <div className={styles.product}>
          {!loaded && (
            <Image
              fill
              src={model.views[view] ?? model.poster}
              alt={
                model.views[view] ? `${model.name}, ${view} view` : model.name
              }
              sizes="(max-width: 767px) 100vw, 48vw"
              className="object-contain"
            />
          )}
          {live && (
            <model-viewer
              ref={viewer}
              key={src}
              loading="eager"
              alt={model.name}
              interaction-prompt="none"
              camera-orbit="30deg 73deg 103%"
              shadow-intensity="0.7"
              style={{ width: "100%", height: "100%", opacity: loaded ? 1 : 0 }}
            />
          )}
        </div>
      </div>
      <div className="site-content">
        <ol className={styles.list}>
          {features.map(({ title, description }, index) => (
            <li key={title}>
              <div className={styles.copy}>
                <span className={styles.label}>
                  0{index + 1} <span /> {model.name}
                </span>
                <h2 className={display.className}>{title}</h2>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
