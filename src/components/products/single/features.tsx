"use client";

import { useEffect, useRef, useState } from "react";
import type { ModelViewerElement } from "@google/model-viewer";
import Image from "next/image";
import { Bebas_Neue } from "next/font/google";
import type { BannerModel } from "./banner-models";
import styles from "./features.module.css";

const display = Bebas_Neue({ subsets: ["latin"], weight: "400" });
const views = [
  ["hero", 30, 73],
  ["front", 0, 88],
  ["left", -40, 60],
  ["side", -90, 83],
  ["rear", -160, 70],
  ["hero", -330, 73],
] as const;

export function Features({ model }: { model: BannerModel }) {
  const list = useRef<HTMLOListElement>(null);
  const viewer = useRef<ModelViewerElement>(null);
  const orbit = useRef("30deg 73deg 103%");
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const rows = list.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    let disposed = false;

    function update() {
      frame = 0;
      const first = rows.children[0].getBoundingClientRect();
      const center = innerHeight * (innerWidth < 768 ? 0.72 : 0.54);
      const progress = Math.max(
        0,
        Math.min(
          model.features.length - 1,
          (center - first.top) / first.height - 0.5,
        ),
      );
      const index = Math.floor(progress);
      const from = views[index % views.length];
      const to =
        views[Math.min(index + 1, model.features.length - 1) % views.length];
      const mix = (a: number, b: number) => a + (b - a) * (progress - index);
      setActive(Math.round(progress));
      if (!motion.matches) {
        orbit.current = `${mix(from[1], to[1])}deg ${mix(from[2], to[2])}deg 103%`;
        if (viewer.current) viewer.current.cameraOrbit = orbit.current;
      }
    }

    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(update);
    }

    function enableViewer() {
      if (!model.src || motion.matches) {
        setLive(false);
        setLoaded(false);
      } else if (visible) {
        import("@google/model-viewer")
          .then(() => {
            if (!disposed && !motion.matches) setLive(true);
          })
          .catch(() => setLive(false));
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        schedule();
        enableViewer();
      },
      { rootMargin: "400px" },
    );
    observer.observe(rows);
    motion.addEventListener("change", enableViewer);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", enableViewer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [model]);

  useEffect(() => {
    const model = viewer.current;
    if (!model) return;
    function showModel() {
      if (viewer.current) viewer.current.cameraOrbit = orbit.current;
      setLoaded(true);
    }
    function showRender() {
      setLoaded(false);
    }
    model.addEventListener("load", showModel);
    model.addEventListener("error", showRender);
    if (model.loaded) showModel();
    return () => {
      model.removeEventListener("load", showModel);
      model.removeEventListener("error", showRender);
    };
  }, [live]);

  const view = views[active % views.length][0];
  const features = model.features;
  return (
    <section
      id="features"
      aria-label={model.name + " features"}
      className={styles.features}
    >
      <div className={styles.stage}>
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
              src={model.src}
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
        <ol className={styles.list} ref={list}>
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
