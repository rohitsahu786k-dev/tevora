"use client";

import { ButtonControl, SecondaryButton } from "@/components/ui/button";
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
import type { ProductHotspot, ProductModel } from "@/lib/products/experience";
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

/** Derive a smooth close-up camera orbit from a hotspot's surface normal. */
function orbitForHotspot(hotspot: ProductHotspot): string {
  const parts = (hotspot.normal ?? "0 0 1")
    .trim()
    .split(/\s+/)
    .map((n) => parseFloat(n) || 0);
  const [nx = 0, ny = 0, nz = 1] = parts;
  if (Math.abs(ny) > 0.7) return "22deg 46deg 72%";
  if (Math.abs(nx) > 0.7)
    return nx > 0 ? "76deg 76deg 70%" : "-76deg 76deg 70%";
  return nz < 0 ? "195deg 72deg 70%" : "18deg 74deg 70%";
}

/**
 * Interactive GLB viewer built on @google/model-viewer. Every control performs
 * a real action: rotate toggle, zoom, camera reset, fullscreen, AR (only when
 * the device supports it), studio lighting atmosphere, scroll-linked turntable,
 * and bi-directional hotspot camera focus.
 */
export function ProductModelViewer({
  model,
  fallback,
  className,
  orbitRequest,
  activeHotspotId,
  onHotspotChange,
  studioTheme = "light",
  scrollAzimuthDeg,
  modelLabel,
}: {
  model: ProductModel;
  fallback: Fallback;
  className?: string;
  /** Moves the camera to `orbit`; change `key` to repeat the same orbit. */
  orbitRequest?: { orbit: string; label: string; key: number } | null;
  /** Optional controlled hotspot selection (synced with external detail list). */
  activeHotspotId?: string | null;
  onHotspotChange?: (id: string | null) => void;
  /** Studio backdrop & lighting atmosphere. */
  studioTheme?: "light" | "dark";
  /** Optional scroll-driven azimuth offset (degrees) prior to manual drag. */
  scrollAzimuthDeg?: number | null;
  /** Optional concise model name shown in the live telemetry badge. */
  modelLabel?: string;
}) {
  const reduced = useReducedMotion();
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const fullscreenButtonRef = useRef<HTMLButtonElement>(null);
  const userInteractedRef = useRef(false);

  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [progress, setProgress] = useState(0);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [arReady, setArReady] = useState(false);
  const [rotating, setRotating] = useState(model.autoRotate && !reduced);
  const [fullscreen, setFullscreen] = useState(false);
  const [internalHotspot, setInternalHotspot] = useState<string | null>(null);
  const hintId = useId();
  const [announce, setAnnounce] = useState("");

  const activeHotspot =
    activeHotspotId !== undefined ? activeHotspotId : internalHotspot;

  const setHotspot = useCallback(
    (next: string | null) => {
      if (onHotspotChange) onHotspotChange(next);
      else setInternalHotspot(next);
    },
    [onHotspotChange],
  );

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
    const onPointerDown = () => {
      userInteractedRef.current = true;
    };
    element.addEventListener("progress", onProgress);
    element.addEventListener("load", onLoad);
    element.addEventListener("error", onError);
    element.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      element.removeEventListener("progress", onProgress);
      element.removeEventListener("load", onLoad);
      element.removeEventListener("error", onError);
      element.removeEventListener("pointerdown", onPointerDown);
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

  const resetCamera = useCallback(
    () =>
      withViewer((element) => {
        element.cameraOrbit = model.cameraOrbit ?? "30deg 72deg 105%";
        element.cameraTarget = model.cameraTarget ?? "auto auto auto";
        element.fieldOfView = model.fieldOfView ?? "auto";
        setHotspot(null);
        setAnnounce("Camera reset");
      }),
    [
      model.cameraOrbit,
      model.cameraTarget,
      model.fieldOfView,
      setHotspot,
      withViewer,
    ],
  );

  // Camera presets ("Front", "Side", ...) chosen outside the viewer.
  useEffect(() => {
    if (!orbitRequest) return;
    const element = viewerRef.current;
    if (!element || status !== "ready") return;
    userInteractedRef.current = true;
    element.cameraOrbit = orbitRequest.orbit;
    element.cameraTarget = model.cameraTarget ?? "auto auto auto";
    queueMicrotask(() => {
      setRotating(false);
      setHotspot(null);
      setAnnounce(`${orbitRequest.label} view`);
    });
  }, [orbitRequest, status, model.cameraTarget, setHotspot]);

  // Smooth camera flight when a hotspot is activated (from 3D marker or external list).
  useEffect(() => {
    const element = viewerRef.current;
    if (!element || status !== "ready") return;
    if (!activeHotspot) return;
    const targetHotspot = model.hotspots.find((h) => h.id === activeHotspot);
    if (!targetHotspot) return;
    userInteractedRef.current = true;
    element.cameraTarget = targetHotspot.position;
    element.cameraOrbit = orbitForHotspot(targetHotspot);
    queueMicrotask(() => {
      setRotating(false);
      setAnnounce(`Focused on ${targetHotspot.title}`);
    });
  }, [activeHotspot, model.hotspots, status]);

  // Gentle scroll-synchronized rotation before the user manually drags.
  useEffect(() => {
    if (
      reduced ||
      status !== "ready" ||
      userInteractedRef.current ||
      activeHotspot ||
      typeof scrollAzimuthDeg !== "number"
    ) {
      return;
    }
    const element = viewerRef.current;
    if (!element) return;
    element.cameraOrbit = `${scrollAzimuthDeg.toFixed(1)}deg 72deg 105%`;
  }, [scrollAzimuthDeg, reduced, status, activeHotspot]);

  const retry = () => {
    setStatus("loading");
    setProgress(0);
    setArReady(false);
    setAttempt((value) => value + 1);
  };

  const hotspot = model.hotspots.find((item) => item.id === activeHotspot);
  const showFallbackImage = supported === false || status === "error";
  const isDark = studioTheme === "dark";

  return (
    <div
      ref={shellRef}
      className={cn(
        "relative isolate overflow-hidden transition-colors duration-500",
        isDark
          ? "bg-[radial-gradient(ellipse_at_50%_46%,#152420_0%,#0b1210_58%,#060908_100%)]"
          : "bg-[radial-gradient(ellipse_at_50%_42%,#ffffff_0%,#f3f4f4_62%,#e8eae9_100%)]",
        fullscreen
          ? "fixed inset-0 z-[120] h-dvh w-screen"
          : "aspect-[4/3] w-full",
        className,
      )}
    >
      {/* Subtle architectural floor glow in dark studio mode */}
      {isDark && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-[18%] bottom-[12%] h-[18%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(47_121_104/0.24),transparent)] blur-2xl"
        />
      )}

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
          rotation-per-second="14deg"
          interpolation-decay="140"
          camera-orbit={model.cameraOrbit}
          camera-target={model.cameraTarget}
          field-of-view={model.fieldOfView}
          min-field-of-view="12deg"
          shadow-intensity={isDark ? "1.15" : "0.9"}
          shadow-softness={isDark ? "0.85" : "1"}
          exposure={isDark ? "0.92" : "1.02"}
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
          {model.hotspots.map((item) => {
            const isSelected = activeHotspot === item.id;
            return (
              <ButtonControl
                key={item.id}
                type="button"
                slot={`hotspot-${item.id}`}
                data-position={item.position}
                data-normal={item.normal}
                data-visibility-attribute="visible"
                aria-label={`${item.title}. ${isSelected ? "Close details" : "Show details"}`}
                aria-expanded={isSelected}
                onClick={() => {
                  if (isSelected) {
                    resetCamera();
                  } else {
                    setHotspot(item.id);
                  }
                }}
                className={cn(
                  "group/hs relative grid size-8 place-items-center rounded-full border-2 border-white text-white shadow-[0_6px_18px_rgb(0_0_0/0.30)] transition-[opacity,transform,background-color] duration-200 hover:scale-115 [&:not([data-visible])]:pointer-events-none [&:not([data-visible])]:opacity-0",
                  isSelected
                    ? "scale-115 bg-[#2f7968]"
                    : "bg-[#111816]/90 hover:bg-[#2f7968]",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-0 -z-10 animate-ping rounded-full motion-reduce:hidden",
                    isSelected ? "bg-[#6ee7b7]/55" : "bg-[#2f7968]/40",
                  )}
                />
                <Plus
                  aria-hidden
                  className={cn(
                    "size-4 transition-transform duration-200",
                    isSelected && "rotate-45",
                  )}
                />
              </ButtonControl>
            );
          })}
        </model-viewer>
      )}

      {showFallbackImage && (
        <Image
          src={model.poster ?? fallback.src}
          alt={fallback.alt}
          fill
          sizes="(min-width:1024px) 58vw, 100vw"
          className="object-contain p-4"
        />
      )}

      {status === "loading" && supported === true && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-4"
          role="status"
        >
          <div
            className={cn(
              "mx-auto max-w-xs rounded-2xl p-3 text-center shadow-sm backdrop-blur-md",
              isDark
                ? "border border-white/10 bg-[#111816]/85 text-white"
                : "bg-white/90 text-[#111816]",
            )}
          >
            <p className="font-mono text-[11px] font-semibold tracking-wider uppercase opacity-75">
              Loading 3D model · {Math.round(progress * 100)}%
            </p>
            <div
              className={cn(
                "mt-2 h-1 overflow-hidden rounded-full",
                isDark ? "bg-white/15" : "bg-black/10",
              )}
              role="progressbar"
              aria-label="3D model loading progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
            >
              <div
                className="h-full bg-[#2f7968] transition-[width] duration-200"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {(status === "error" || supported === false) && (
        <div className="text-graphite absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-white/92 p-3 text-sm shadow-sm backdrop-blur">
          <span role="alert">
            {supported === false
              ? "3D view is not available on this device. Showing the product image."
              : "The 3D model could not be loaded."}
          </span>
          {supported !== false && (
            <SecondaryButton
              type="button"
              onClick={() => {
                setSupported(true);
                retry();
              }}
            >
              <RefreshCw aria-hidden className="size-4" />
              Retry
            </SecondaryButton>
          )}
        </div>
      )}

      {status === "ready" && (
        <>
          <p
            id={hintId}
            className={cn(
              "pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full px-4 py-1.5 text-center text-xs whitespace-nowrap shadow-sm backdrop-blur-md",
              isDark
                ? "border border-white/10 bg-[#111816]/80 text-white/75"
                : "border border-black/5 bg-white/85 text-[#4a524f]",
            )}
          >
            Drag to rotate · Scroll or pinch to zoom · Tap pins to inspect
          </p>
          <div
            className="absolute top-4 right-4 z-10 flex flex-col gap-2"
            role="toolbar"
            aria-label="3D viewer controls"
            aria-orientation="vertical"
          >
            <ControlButton
              dark={isDark}
              label={
                rotating
                  ? "Pause automatic rotation"
                  : "Start automatic rotation"
              }
              pressed={rotating}
              onClick={() => {
                userInteractedRef.current = true;
                setRotating((value) => !value);
              }}
            >
              {rotating ? (
                <Pause aria-hidden className="size-4" />
              ) : (
                <Play aria-hidden className="size-4" />
              )}
            </ControlButton>
            <ControlButton
              dark={isDark}
              label="Zoom in"
              onClick={() => {
                userInteractedRef.current = true;
                withViewer((element) => element.zoom(8));
              }}
            >
              <ZoomIn aria-hidden className="size-4" />
            </ControlButton>
            <ControlButton
              dark={isDark}
              label="Zoom out"
              onClick={() => {
                userInteractedRef.current = true;
                withViewer((element) => element.zoom(-8));
              }}
            >
              <ZoomOut aria-hidden className="size-4" />
            </ControlButton>
            <ControlButton
              dark={isDark}
              label="Reset camera"
              onClick={resetCamera}
            >
              <RotateCcw aria-hidden className="size-4" />
            </ControlButton>
            {arReady && (
              <ControlButton
                dark={isDark}
                label="View in your space (AR)"
                onClick={() =>
                  withViewer((element) => void element.activateAR())
                }
              >
                <Smartphone aria-hidden className="size-4" />
              </ControlButton>
            )}
            <ControlButton
              dark={isDark}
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
          <div
            className={cn(
              "pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-sm backdrop-blur-md",
              isDark
                ? "border border-white/10 bg-[#111816]/80 text-white"
                : "border border-black/5 bg-white/88 text-[#1d2422]",
            )}
          >
            <Box
              aria-hidden
              className={cn(
                "size-3.5",
                isDark ? "text-[#6ee7b7]" : "text-[#2f7968]",
              )}
            />
            <span>360° Interactive</span>
            {modelLabel && (
              <>
                <span className="opacity-30">·</span>
                <span className="font-mono text-[11px] tracking-wider uppercase opacity-80">
                  {modelLabel}
                </span>
              </>
            )}
          </div>
        </>
      )}

      {hotspot && (
        <aside
          className={cn(
            "absolute inset-x-3 bottom-14 z-20 max-w-sm rounded-2xl p-5 shadow-[0_24px_60px_rgb(16_32_29/0.24)] backdrop-blur-xl sm:right-auto sm:left-4",
            isDark
              ? "border border-white/15 bg-[#111b19]/92 text-white"
              : "border border-black/5 bg-white/95 text-[#1d2422]",
          )}
          aria-label={`${hotspot.title} details`}
        >
          <ButtonControl
            type="button"
            onClick={resetCamera}
            aria-label="Close hotspot details and reset camera"
            className={cn(
              "absolute top-2.5 right-2.5 grid size-8 place-items-center rounded-full transition-colors",
              isDark ? "hover:bg-white/10" : "hover:bg-black/5",
            )}
          >
            <X aria-hidden className="size-4" />
          </ButtonControl>
          {hotspot.image && (
            <div className="bg-surface-muted relative mb-3 aspect-[16/9] overflow-hidden rounded-xl">
              <Image
                src={hotspot.image}
                alt={hotspot.imageAlt || hotspot.title}
                fill
                sizes="24rem"
                className="object-cover"
              />
            </div>
          )}
          <p
            className={cn(
              "font-mono text-[11px] font-semibold tracking-wider uppercase",
              isDark ? "text-[#6ee7b7]" : "text-[#2f7968]",
            )}
          >
            Component {String(hotspot.order).padStart(2, "0")}
          </p>
          <h3 className="mt-1 pr-7 text-base font-semibold tracking-tight">
            {hotspot.title}
          </h3>
          {hotspot.description && (
            <p
              className={cn(
                "mt-2 text-sm leading-relaxed",
                isDark ? "text-white/70" : "text-[#5b625f]",
              )}
            >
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
  dark,
  children,
}: {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  onClick: () => void;
  pressed?: boolean;
  dark?: boolean;
  children: ReactNode;
}) {
  return (
    <ButtonControl
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      className={cn(
        "grid size-10 place-items-center rounded-full border shadow-[0_4px_14px_rgb(0_0_0/0.12)] backdrop-blur-md transition-[background-color,transform,color] hover:scale-105",
        dark
          ? "border-white/12 bg-[#111b19]/85 text-white hover:bg-[#1a2925] aria-pressed:bg-[#6ee7b7] aria-pressed:text-[#0a0f0e]"
          : "border-black/6 bg-white/92 text-[#1d2422] hover:bg-white aria-pressed:bg-[#111816] aria-pressed:text-white",
      )}
    >
      {children}
    </ButtonControl>
  );
}

export default ProductModelViewer;
