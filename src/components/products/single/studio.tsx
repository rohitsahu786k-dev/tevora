"use client";

import { ButtonControl } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { ModelViewerElement } from "@google/model-viewer";
import { ArrowUpRight, Maximize, Minus, Plus, RotateCcw } from "lucide-react";
import type { BannerModel } from "./banner-models";
import type { ProductHotspot } from "@/lib/products/experience";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import styles from "./studio.module.css";

const finishes = [
  ["Original finish", "#dfdfdf", "#3f3f3f"],
  ["Graphite & ivory", "#444b50", "#fff8eb"],
  ["Forest & charcoal", "#438972", "#42494d"],
  ["Ocean & pearl", "#507fb2", "#e4ebef"],
  ["Clay & espresso", "#c78064", "#60443b"],
] as const;

const cameras: Record<string, [number, number, number]> = {
  screen: [12, 80, 65],
  camera: [12, 80, 48],
  surface: [24, 44, 58],
  modules: [42, 32, 50],
  rail: [20, 81, 52],
  frame: [62, 75, 55],
  panel: [12, 80, 55],
  inlay: [-15, 78, 48],
  base: [35, 74, 55],
  audio: [10, 81, 48],
};

export function Studio({ model }: { model: BannerModel }) {
  const stage = useRef<HTMLDivElement>(null);
  const originals = useRef(new Map<string, [number, number, number, number]>());
  const viewer = useRef<ModelViewerElement>(null);
  const reduced = useReducedMotion();
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(
    "idle",
  );
  const [finish, setFinish] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [feature, setFeature] = useState<ProductHotspot | null>(null);
  const ready = status === "ready";
  const [name, top, frame] = finishes[finish];

  useEffect(() => {
    let disposed = false;
    import("@google/model-viewer")
      .then(() => {
        if (!disposed) setStatus("loading");
      })
      .catch(() => {
        if (!disposed) setStatus("error");
      });
    return () => {
      disposed = true;
    };
  }, []);

  useEffect(() => {
    const el = viewer.current;
    if (!el) return;
    const loaded = () => setStatus("ready");
    const error = () => setStatus("error");
    el.addEventListener("load", loaded);
    el.addEventListener("error", error);
    if (el.loaded && status === "loading") loaded();
    return () => {
      el.removeEventListener("load", loaded);
      el.removeEventListener("error", error);
    };
  }, [status]);

  useEffect(() => {
    if (!ready) return;
    for (const material of viewer.current?.model?.materials ?? []) {
      const color = model.finishes[0].includes(material.name)
        ? top
        : model.finishes[1].includes(material.name)
          ? frame
          : null;
      if (!color) continue;
      const pbr = material.pbrMetallicRoughness;
      const original =
        originals.current.get(material.name) ?? pbr.baseColorFactor;
      originals.current.set(material.name, original);
      pbr.setBaseColorFactor(finish === 0 ? original : color);
    }
  }, [ready, model, finish, top, frame]);

  useEffect(() => {
    const el = viewer.current;
    if (el) el.autoRotate = ready && !hovered && !feature;
  }, [ready, hovered, feature]);

  useEffect(() => {
    const el = viewer.current;
    if (!ready || !el) return;
    let frame = 0;
    function checkHover(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const { clientX, clientY, buttons } = event;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Only the rendered model should pause the turntable.
        setHovered(Boolean(buttons || el?.materialFromPoint(clientX, clientY)));
      });
    }
    function resume() {
      cancelAnimationFrame(frame);
      setHovered(false);
    }
    el.addEventListener("pointermove", checkHover);
    el.addEventListener("pointerup", checkHover);
    el.addEventListener("pointerleave", resume);
    window.addEventListener("blur", resume);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", checkHover);
      el.removeEventListener("pointerup", checkHover);
      el.removeEventListener("pointerleave", resume);
      window.removeEventListener("blur", resume);
    };
  }, [ready]);

  function moveCamera(el: ModelViewerElement, item: ProductHotspot | null) {
    el.fieldOfView = "auto";
    el.cameraTarget = item?.position ?? "auto auto auto";
    const [theta, phi, radius] = item
      ? (cameras[item.id] ?? [12, 73, 60])
      : [25, 73, 103];
    const current = el.getCameraOrbit().theta;
    const delta = (theta * Math.PI) / 180 + el.turntableRotation - current;
    el.cameraOrbit = `${current + Math.atan2(Math.sin(delta), Math.cos(delta))}rad ${phi}deg ${radius}%`;
  }

  useEffect(() => {
    const el = viewer.current;
    if (!el || !ready) return;
    moveCamera(el, feature);
    if (reduced) el.jumpCameraToGoal();
  }, [ready, feature, reduced]);

  return (
    <section
      id="design"
      aria-labelledby="design-title"
      className="site-content text-brand-900 scroll-mt-24 py-12 lg:py-[5vw]"
    >
      <header className={styles.header}>
        <p className="type-eyebrow text-accent mb-3">{model.category}</p>
        <h2 id="design-title">
          Interactive <em className="text-accent">3D Studio</em>
        </h2>
      </header>
      <div className={styles.layout}>
        <div
          ref={stage}
          className={styles.stage}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") {
              setHovered(false);
              setFeature(null);
            }
          }}
          onPointerDown={(event) => {
            if (event.pointerType !== "mouse") setHovered(true);
          }}
          onPointerUp={(event) => {
            if (event.pointerType !== "mouse") setHovered(false);
          }}
          onPointerCancel={() => setHovered(false)}
        >
          {!ready && (
            <Image
              src={model.poster}
              alt={model.name}
              fill
              sizes="(min-width:1024px) 60vw, 95vw"
              className="object-contain mix-blend-multiply"
            />
          )}
          {(ready || status === "loading") && (
            <model-viewer
              ref={viewer}
              src={model.src}
              alt={model.name + " interactive model"}
              camera-controls=""
              touch-action="pan-y"
              interaction-prompt="none"
              loading="eager"
              auto-rotate-delay="0"
              rotation-per-second="16deg"
              interpolation-decay="110"
              camera-orbit="25deg 73deg 103%"
              min-camera-orbit="auto 5deg 35%"
              max-camera-orbit="auto 100deg 125%"
              environment-image="neutral"
              shadow-intensity="1.15"
              shadow-softness="0.92"
              style={{ width: "100%", height: "100%", opacity: ready ? 1 : 0 }}
            >
              {feature && (
                <span
                  key={feature.id}
                  aria-hidden="true"
                  className={styles.pin}
                  slot={"hotspot-" + feature.id}
                  data-position={feature.position}
                  data-normal={feature.normal}
                  data-visibility-attribute="visible"
                />
              )}
            </model-viewer>
          )}
          <div className={styles.tools}>
            <ButtonControl
              type="button"
              disabled={!ready}
              aria-label="Reset view"
              onClick={() => {
                setFeature(null);
                if (viewer.current) moveCamera(viewer.current, null);
              }}
            >
              <RotateCcw />
            </ButtonControl>
            <ButtonControl
              type="button"
              disabled={!ready}
              aria-label="Zoom in"
              onClick={() => viewer.current?.zoom(2)}
            >
              <Plus />
            </ButtonControl>
            <ButtonControl
              type="button"
              disabled={!ready}
              aria-label="Zoom out"
              onClick={() => viewer.current?.zoom(-2)}
            >
              <Minus />
            </ButtonControl>
            <ButtonControl
              type="button"
              aria-label="Toggle full screen"
              onClick={() =>
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : stage.current?.requestFullscreen?.()
              }
            >
              <Maximize />
            </ButtonControl>
          </div>
        </div>
        <aside className={styles.panel} aria-label="Model options">
          <h3>{model.name}</h3>
          <p className="text-ink-muted">{model.kind}</p>
          {status === "error" && (
            <p role="status">
              Showing a still image. Interactive finishes require WebGL.
            </p>
          )}
          {model.finishes[0].length > 0 && (
            <fieldset disabled={!ready}>
              <legend>
                Finish preview <span>{name}</span>
              </legend>
              <div className="flex gap-3">
                {finishes.map(([label, primary, secondary], i) => (
                  <ButtonControl
                    type="button"
                    key={label}
                    aria-label={label}
                    title={label}
                    aria-pressed={finish === i}
                    onClick={() => setFinish(i)}
                    style={{
                      backgroundColor: secondary,
                      backgroundImage: `linear-gradient(135deg, ${primary} 49.5%, transparent 50.5%)`,
                    }}
                  />
                ))}
              </div>
            </fieldset>
          )}
          {model.hotspots.length > 0 && <h4>Explore features</h4>}
          {model.hotspots.map((item) => {
            const selected = feature?.id === item.id;
            return (
              <div key={item.id} className={styles.feature}>
                <ButtonControl
                  type="button"
                  aria-expanded={selected}
                  onClick={() => setFeature(selected ? null : item)}
                >
                  <span>{item.order}</span>
                  {item.title}
                  {selected ? <Minus /> : <ArrowUpRight />}
                </ButtonControl>
                {selected && <p>{item.description}</p>}
              </div>
            );
          })}
        </aside>
      </div>
    </section>
  );
}
