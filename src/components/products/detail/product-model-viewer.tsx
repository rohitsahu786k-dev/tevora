"use client";

import Image from "next/image";
import {
  Box,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RefreshCw,
  Smartphone,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import type { ProductModel } from "@/lib/products/experience";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";
import type { ModelViewerElement } from "@google/model-viewer";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": React.DetailedHTMLProps<
        React.HTMLAttributes<ModelViewerElement>,
        ModelViewerElement
      > &
        Record<string, unknown>;
    }
  }
}

type Fallback = { src: string; alt: string };

function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Interactive GLB viewer built on @google/model-viewer. Every control performs
 * a real action: rotate toggle, zoom, camera reset, fullscreen, AR (only when
 * the device supports it) and CMS-managed hotspots.
 */
export function ProductModelViewer({
  model,
  fallback,
  className,
}: {
  model: ProductModel;
  fallback: Fallback;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const fullscreenButtonRef = useRef<HTMLButtonElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [progress, setProgress] = useState(0);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [arReady, setArReady] = useState(false);
  const [rotating, setRotating] = useState(model.autoRotate && !reduced);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const hintId = useId();
  const [announce, setAnnounce] = useState("");

  // Register the custom element on demand (client only, never on the server).
  useEffect(() => {
    let cancelled = false;
    if (!webglAvailable()) {
      queueMicrotask(() => !cancelled && setSupported(false));
      return;
    }
    import("@google/model-viewer")
      .then(() => !cancelled && setSupported(true))
      .catch(() => !cancelled && (setSupported(true), setStatus("error")));
    return () => {
      cancelled = true;
    };
  }, []);

  // Viewer events. Re-bound whenever the element is recreated by "Retry".
  useEffect(() => {
    const element = viewerRef.current;
    if (!element || supported !== true) return;
    const onProgress = (event: Event) => {
      const total = (event as CustomEvent<{ totalProgress: number }>).detail
        ?.totalProgress;
      if (typeof total === "number") setProgress(total);
    };
    const onLoad = () => {
      setStatus("ready");
      setProgress(1);
      setArReady(model.ar && element.canActivateAR);
    };
    const onError = () => setStatus("error");
    element.addEventListener("progress", onProgress);
    element.addEventListener("load", onLoad);
    element.addEventListener("error", onError);
    return () => {
      element.removeEventListener("progress", onProgress);
      element.removeEventListener("load", onLoad);
      element.removeEventListener("error", onError);
    };
  }, [supported, attempt, model.ar]);

  // Fullscreen is a fixed overlay so it also works where the Fullscreen API is
  // unavailable (iOS Safari). Escape closes it and focus returns to the button.
  useEffect(() => {
    if (!fullscreen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    const trigger = fullscreenButtonRef.current;
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [fullscreen]);

  const withViewer = useCallback(
    (action: (element: ModelViewerElement) => void) => {
      const element = viewerRef.current;
      if (element && status === "ready") action(element);
    },
    [status],
  );

  const resetCamera = () =>
    withViewer((element) => {
      element.cameraOrbit = model.cameraOrbit ?? "auto auto auto";
      element.cameraTarget = model.cameraTarget ?? "auto auto auto";
      element.fieldOfView = model.fieldOfView ?? "auto";
      element.jumpCameraToGoal();
      setActiveHotspot(null);
      setAnnounce("Camera reset");
    });

  const retry = () => {
    setStatus("loading");
    setProgress(0);
    setArReady(false);
    setAttempt((value) => value + 1);
  };

  const hotspot = model.hotspots.find((item) => item.id === activeHotspot);
  const showFallbackImage = supported === false || status === "error";

  return (
    <div
      ref={shellRef}
      className={cn(
        "relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_center,#ffffff_0%,#eceae4_100%)]",
        fullscreen
          ? "fixed inset-0 z-[120] h-dvh w-screen"
          : "aspect-[4/3] w-full",
        className,
      )}
    >
      {supported === true && status !== "error" && (
        <model-viewer
          key={attempt}
          ref={viewerRef}
          src={model.src}
          ios-src={model.usdz ?? undefined}
          poster={model.poster ?? undefined}
          alt={model.alt}
          camera-controls=""
          touch-action="pan-y"
          auto-rotate={rotating ? "" : undefined}
          auto-rotate-delay="0"
          rotation-per-second="18deg"
          camera-orbit={model.cameraOrbit}
          camera-target={model.cameraTarget}
          field-of-view={model.fieldOfView}
          min-field-of-view="10deg"
          shadow-intensity="0.9"
          shadow-softness="1"
          exposure="1"
          environment-image="neutral"
          interaction-prompt="none"
          reveal="auto"
          loading="eager"
          ar={model.ar ? "" : undefined}
          ar-modes="webxr scene-viewer quick-look"
          aria-describedby={hintId}
          className="absolute inset-0 block size-full outline-offset-[-3px]"
          style={{
            background: "transparent",
            ["--poster-color" as string]: "transparent",
            ["--progress-bar-height" as string]: "0px",
            ["--progress-bar-color" as string]: "transparent",
          }}
        >
          {model.hotspots.map((item) => (
            <button
              key={item.id}
              type="button"
              slot={`hotspot-${item.id}`}
              data-position={item.position}
              data-normal={item.normal}
              data-visibility-attribute="visible"
              aria-label={`${item.title}. Show details`}
              aria-expanded={activeHotspot === item.id}
              onClick={() =>
                setActiveHotspot((current) =>
                  current === item.id ? null : item.id,
                )
              }
              className="bg-brand-900 grid size-7 place-items-center rounded-full border-2 border-white text-white shadow-md transition-opacity [&:not([data-visible])]:pointer-events-none [&:not([data-visible])]:opacity-0"
            >
              <Plus aria-hidden className="size-4" />
            </button>
          ))}
        </model-viewer>
      )}

      {showFallbackImage && (
        <Image
          src={model.poster ?? fallback.src}
          alt={fallback.alt}
          fill
          sizes="(min-width:1024px) 58vw, 100vw"
          className="object-contain"
        />
      )}

      {status === "loading" && supported === true && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-4"
          role="status"
        >
          <div className="mx-auto max-w-xs bg-white/90 p-3 text-center shadow-sm">
            <p className="type-spec-label text-ink-muted">
              Loading 3D model {Math.round(progress * 100)}%
            </p>
            <div
              className="bg-line mt-2 h-1 overflow-hidden"
              role="progressbar"
              aria-label="3D model loading progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
            >
              <div
                className="bg-accent h-full transition-[width] duration-200"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {(status === "error" || supported === false) && (
        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-center gap-3 bg-white/92 p-3 text-sm">
          <span role="alert">
            {supported === false
              ? "3D view is not available on this device. Showing the product image."
              : "The 3D model could not be loaded."}
          </span>
          {supported !== false && (
            <button
              type="button"
              onClick={() => {
                setSupported(true);
                retry();
              }}
              className="border-graphite inline-flex min-h-10 items-center gap-2 border px-3 font-semibold"
            >
              <RefreshCw aria-hidden className="size-4" />
              Retry
            </button>
          )}
        </div>
      )}

      {status === "ready" && (
        <>
          <p
            id={hintId}
            className="text-ink-muted pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 bg-white/85 px-3 py-1.5 text-center text-xs whitespace-nowrap"
          >
            Drag to rotate · Scroll or pinch to zoom
          </p>
          <div
            className="absolute top-3 right-3 z-10 flex flex-col gap-2"
            role="toolbar"
            aria-label="3D viewer controls"
            aria-orientation="vertical"
          >
            <ControlButton
              label={
                rotating
                  ? "Pause automatic rotation"
                  : "Start automatic rotation"
              }
              pressed={rotating}
              onClick={() => setRotating((value) => !value)}
            >
              {rotating ? (
                <Pause aria-hidden className="size-4" />
              ) : (
                <Play aria-hidden className="size-4" />
              )}
            </ControlButton>
            <ControlButton
              label="Zoom in"
              onClick={() => withViewer((element) => element.zoom(8))}
            >
              <ZoomIn aria-hidden className="size-4" />
            </ControlButton>
            <ControlButton
              label="Zoom out"
              onClick={() => withViewer((element) => element.zoom(-8))}
            >
              <ZoomOut aria-hidden className="size-4" />
            </ControlButton>
            <ControlButton label="Reset camera" onClick={resetCamera}>
              <RotateCcw aria-hidden className="size-4" />
            </ControlButton>
            {arReady && (
              <ControlButton
                label="View in your space (AR)"
                onClick={() =>
                  withViewer((element) => void element.activateAR())
                }
              >
                <Smartphone aria-hidden className="size-4" />
              </ControlButton>
            )}
            <ControlButton
              ref={fullscreenButtonRef}
              label={
                fullscreen ? "Exit full screen" : "View 3D model full screen"
              }
              onClick={() => setFullscreen((value) => !value)}
            >
              {fullscreen ? (
                <Minimize2 aria-hidden className="size-4" />
              ) : (
                <Maximize2 aria-hidden className="size-4" />
              )}
            </ControlButton>
          </div>
          <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-2 bg-white/85 px-2.5 py-1.5 text-xs font-semibold">
            <Box aria-hidden className="text-accent size-4" />
            360° view
          </div>
        </>
      )}

      {hotspot && (
        <aside
          className="border-line absolute inset-x-3 bottom-12 z-20 max-w-sm border bg-white p-4 shadow-lg sm:right-auto sm:left-3"
          aria-label={`${hotspot.title} details`}
        >
          <button
            type="button"
            onClick={() => setActiveHotspot(null)}
            aria-label="Close hotspot details"
            className="absolute top-1 right-1 grid size-9 place-items-center"
          >
            <X aria-hidden className="size-4" />
          </button>
          {hotspot.image && (
            <div className="bg-surface-muted relative mb-3 aspect-[16/9]">
              <Image
                src={hotspot.image}
                alt={hotspot.imageAlt || hotspot.title}
                fill
                sizes="24rem"
                className="object-cover"
              />
            </div>
          )}
          <h3 className="type-h5 pr-8">{hotspot.title}</h3>
          {hotspot.description && (
            <p className="type-body-sm text-ink-muted mt-2">
              {hotspot.description}
            </p>
          )}
        </aside>
      )}
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  );
}

function ControlButton({
  ref,
  label,
  onClick,
  pressed,
  children,
}: {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      className="border-line text-graphite hover:border-graphite hover:bg-surface-muted grid size-11 place-items-center border bg-white/95 shadow-sm transition-colors"
    >
      {children}
    </button>
  );
}

export default ProductModelViewer;
