"use client";

import { ButtonControl } from "@/components/ui/button";
import Image from "next/image";
import dynamic from "next/dynamic";
import { Crosshair, Expand, RotateCcw, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import { useRef, useState, type CSSProperties } from "react";
import type {
  ManagedProductModel,
  ProductModel,
} from "@/lib/products/experience";
import type { ShowcaseModel } from "@/content/product-3d";
import { cn } from "@/lib/utils";
import { useSelectedModel } from "./variant-store";

const ProductModelViewer = dynamic(
  () =>
    import("@/components/products/detail/product-model-viewer").then(
      (module) => module.ProductModelViewer,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="grid size-full place-items-center text-sm text-[#68706c]">
        Preparing 3D studio…
      </div>
    ),
  },
);

type Props = {
  productSlug: string;
  productName: string;
  /** Local representative models (with renders and hotspots). */
  models: ShowcaseModel[];
  defaultModelId: string | null;
  /** Models managed in WordPress; shown instead of local fallback models. */
  managedModels: ManagedProductModel[];
  images: { src: string; alt: string; label?: string }[];
  stageStyle?: CSSProperties;
};

export function DesignStudio({
  productSlug,
  productName,
  models,
  defaultModelId,
  managedModels,
  images,
  stageStyle,
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedId, select] = useSelectedModel(
    productSlug,
    defaultModelId ?? "",
  );
  const managed =
    managedModels.find((item) => item.id === selectedId) ??
    managedModels[0] ??
    null;
  const local = managed
    ? null
    : (models.find((item) => item.id === selectedId) ?? models[0] ?? null);

  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    alt: string;
    label?: string;
  } | null>(null);
  const [scrollAzimuth, setScrollAzimuth] = useState<number | null>(null);
  const [orbit, setOrbit] = useState<{
    orbit: string;
    label: string;
    key: number;
    model: string;
  } | null>(null);

  // Subtle scroll-driven turntable rotation as the user enters the 3D studio.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    // Sweeps gently from 16deg to 46deg across the scroll travel.
    setScrollAzimuth(16 + latest * 30);
  });

  const viewerModel: ProductModel | null =
    managed?.model ??
    (local
      ? {
          src: local.src,
          poster: local.poster,
          alt: `${local.name} 3D model — ${local.kind.toLowerCase()}`,
          autoRotate: true,
          ar: true,
          usdz: null,
          allowDownload: false,
          cameraOrbit: "30deg 72deg 105%",
          defaultView: "3d",
          hotspots: local.hotspots,
        }
      : null);

  const details = (viewerModel?.hotspots ?? [])
    .slice()
    .sort((a, b) => a.order - b.order);
  const heroImage = images[0] ?? { src: "", alt: productName };

  const handleModelSelect = (id: string) => {
    select(id);
    setOrbit(null);
    setActiveHotspotId(null);
  };

  const choices = managedModels.length ? managedModels : models;
  const activeChoiceId = managed?.id ?? local?.id;
  const representative = local && local.id !== productSlug;
  const activeChoiceName = managed?.name ?? local?.name ?? productName;

  if (!managedModels.length && !models.length && !images.length) return null;

  return (
    <section
      ref={sectionRef}
      id="design"
      aria-labelledby="design-title"
      className="scroll-mt-32 border-t border-black/[0.06] bg-white py-24 text-[#111816] md:py-32"
    >
      <div className="site-content">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#2f7968] uppercase">
              {viewerModel ? "Interactive 3D Studio" : "Architectural Form"}
            </p>
            <h2
              id="design-title"
              className="mt-3 text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.98] font-semibold tracking-[-0.035em] text-balance"
            >
              {viewerModel
                ? "Every angle. Every detail."
                : "Designed around the room."}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-[#56605c]">
              {viewerModel
                ? `${representative ? `${activeChoiceName} represents this product range. ` : ""}Rotate, zoom or select a component to inspect it.`
                : `Views of ${productName} that show the intended form and how it integrates with the room.`}
            </p>
          </div>

          {viewerModel && choices.length > 1 && activeChoiceId && (
            <div
              role="radiogroup"
              aria-label="Choose a model"
              className="inline-flex max-w-full flex-wrap gap-1 self-start rounded-full border border-black/[0.07] bg-[#f4f5f4] p-1 lg:self-auto"
            >
              {choices.map((item) => {
                const checked = item.id === activeChoiceId;
                return (
                  <ButtonControl
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    onClick={() => handleModelSelect(item.id)}
                    className={cn(
                      "relative min-h-9 shrink-0 rounded-full px-4 text-xs font-semibold whitespace-nowrap transition-colors",
                      checked
                        ? "text-white"
                        : "text-[#5c6460] hover:text-[#111816]",
                    )}
                  >
                    {checked && (
                      <motion.span
                        layoutId="studio-model-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-0 -z-10 rounded-full bg-[#111816]"
                      />
                    )}
                    {item.name}
                  </ButtonControl>
                );
              })}
            </div>
          )}
        </div>

        {viewerModel ? (
          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
              <div
                className="overflow-hidden rounded-[2rem] ring-1 ring-black/[0.08]"
                style={stageStyle}
              >
                <ProductModelViewer
                  key={viewerModel.src}
                  model={viewerModel}
                  fallback={heroImage}
                  studioTheme="light"
                  modelLabel={activeChoiceName}
                  activeHotspotId={activeHotspotId}
                  onHotspotChange={setActiveHotspotId}
                  scrollAzimuthDeg={scrollAzimuth}
                  orbitRequest={
                    orbit && local && orbit.model === local.id ? orbit : null
                  }
                  className="aspect-[4/3] lg:aspect-auto lg:h-[min(74vh,720px)]"
                />
              </div>
              {local && local.views.length > 0 && (
                <div className="mt-4">
                  <p className="sr-only" id="angle-help">
                    Choose a view to move the 3D camera.
                  </p>
                  <ul
                    aria-describedby="angle-help"
                    className="-mx-1 flex snap-x [scrollbar-width:thin] gap-2.5 overflow-x-auto px-1 pb-1 lg:grid lg:grid-cols-6 lg:overflow-visible"
                  >
                    {local.views.map((view) => {
                      const current =
                        !activeHotspotId &&
                        orbit?.model === local.id &&
                        orbit.orbit === view.orbit;
                      return (
                        <li
                          key={view.key}
                          className="w-32 shrink-0 snap-start lg:w-auto"
                        >
                          <ButtonControl
                            type="button"
                            aria-pressed={current}
                            onClick={() => {
                              setActiveHotspotId(null);
                              setOrbit({
                                orbit: view.orbit,
                                label: view.label,
                                key: Date.now(),
                                model: local.id,
                              });
                            }}
                            className={cn(
                              "group w-full rounded-2xl bg-[#f5f6f5] p-2 text-left ring-1 transition-[box-shadow,background-color,transform] hover:bg-[#eceded]",
                              current
                                ? "bg-white shadow-[0_6px_18px_rgb(47_121_104/0.14)] ring-2 ring-[#2f7968]"
                                : "ring-black/[0.06]",
                            )}
                          >
                            <span className="relative block aspect-[4/3]">
                              <Image
                                src={view.src}
                                alt=""
                                fill
                                sizes="160px"
                                className="object-contain p-1 drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
                              />
                            </span>
                            <span className="mt-1 flex items-center justify-between px-1 text-xs font-semibold text-[#111816]">
                              <span>{view.label}</span>
                            </span>
                          </ButtonControl>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            {/* Interactive Bi-directional Component Explorer */}
            <aside
              aria-label="Design details"
              className="flex flex-col rounded-[2rem] border border-black/[0.06] bg-[#f6f7f6] p-6 md:p-7 lg:col-span-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-semibold tracking-wider text-[#2f7968] uppercase">
                    {local ? local.name : productName}
                  </p>
                  <h3 className="mt-1.5 text-2xl leading-tight font-semibold tracking-tight">
                    {local ? local.kind : "Design details"}
                  </h3>
                </div>
                {activeHotspotId && (
                  <ButtonControl
                    type="button"
                    onClick={() => {
                      setActiveHotspotId(null);
                      if (local) {
                        setOrbit({
                          orbit: "30deg 72deg 105%",
                          label: "Three-quarter",
                          key: Date.now(),
                          model: local.id,
                        });
                      }
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#111816] ring-1 ring-black/10 transition-colors hover:bg-[#111816] hover:text-white"
                  >
                    <RotateCcw aria-hidden className="size-3" />
                    Reset
                  </ButtonControl>
                )}
              </div>

              {details.length > 0 ? (
                <>
                  <p className="mt-3 text-xs font-medium text-[#646d69]">
                    Select a component to fly the 3D camera directly to it.
                  </p>
                  <ol className="mt-4 flex-1 divide-y divide-black/[0.07]">
                    {details.map((item, index) => {
                      const isSelected = activeHotspotId === item.id;
                      return (
                        <li key={item.id} className="py-1.5">
                          <ButtonControl
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              if (isSelected) {
                                setActiveHotspotId(null);
                                if (local) {
                                  setOrbit({
                                    orbit: "30deg 72deg 105%",
                                    label: "Three-quarter",
                                    key: Date.now(),
                                    model: local.id,
                                  });
                                }
                              } else {
                                setActiveHotspotId(item.id);
                              }
                            }}
                            className={cn(
                              "group flex w-full gap-3.5 rounded-2xl p-3 text-left transition-all",
                              isSelected
                                ? "bg-white shadow-[0_8px_24px_rgb(17_24_22/0.07)] ring-1 ring-[#2f7968]/35"
                                : "hover:bg-white/70",
                            )}
                          >
                            <span
                              className={cn(
                                "grid size-7 shrink-0 place-items-center rounded-full font-mono text-xs font-semibold transition-colors",
                                isSelected
                                  ? "bg-[#2f7968] text-white"
                                  : "bg-[#111816] text-white group-hover:bg-[#2f7968]",
                              )}
                            >
                              {index + 1}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-[#111816]">
                                  {item.title}
                                </span>
                                <Crosshair
                                  aria-hidden
                                  className={cn(
                                    "size-3.5 shrink-0 transition-opacity",
                                    isSelected
                                      ? "text-[#2f7968] opacity-100"
                                      : "text-[#68706c] opacity-0 group-hover:opacity-100",
                                  )}
                                />
                              </span>
                              {item.description && (
                                <span className="mt-1 block text-sm leading-relaxed text-[#56605c]">
                                  {item.description}
                                </span>
                              )}
                            </span>
                          </ButtonControl>
                        </li>
                      );
                    })}
                  </ol>
                </>
              ) : (
                <p className="mt-4 text-sm leading-relaxed text-[#5b625f]">
                  Rotate and zoom the model to review form, proportions and
                  equipment integration.
                </p>
              )}

              <p className="mt-5 border-t border-black/[0.07] pt-4 text-xs leading-relaxed text-[#68706c]">
                Sizes, finishes and equipment are confirmed with the ONESPACE
                project team.
              </p>
            </aside>
          </div>
        ) : (
          /* Enhanced editorial gallery with fullscreen lightbox for non-3D products */
          <ul
            className={cn(
              "mt-12 grid gap-4 lg:gap-5",
              images.length === 2 && "md:grid-cols-2",
              images.length >= 3 &&
                "auto-rows-[minmax(14rem,auto)] md:grid-cols-2 lg:grid-cols-3",
            )}
          >
            {images.slice(0, 5).map((item, index) => (
              <li
                key={item.src}
                className={cn(
                  "group relative overflow-hidden rounded-[2rem] border border-black/[0.05] bg-[#f5f6f5]",
                  images.length === 1 && "aspect-[4/3] md:aspect-[16/8]",
                  images.length === 2 && "aspect-[4/3]",
                  images.length >= 3 &&
                    (index === 0
                      ? "aspect-[4/3] md:col-span-2 lg:row-span-2 lg:aspect-auto lg:min-h-[36rem]"
                      : "aspect-[4/3]"),
                )}
                style={index === 0 ? stageStyle : undefined}
              >
                <ButtonControl
                  type="button"
                  onClick={() => setLightboxImage(item)}
                  aria-label={`Inspect ${item.label ?? productName} full screen`}
                  className="relative block size-full text-left"
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes={
                      index === 0
                        ? "(min-width:1024px) 60vw, 100vw"
                        : "(min-width:1024px) 30vw, (min-width:768px) 50vw, 100vw"
                    }
                    className="object-contain p-6 mix-blend-multiply transition-transform duration-700 group-hover:scale-[1.03] md:p-10"
                  />
                  {item.label && (
                    <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#111816] shadow-sm backdrop-blur">
                      {item.label}
                    </span>
                  )}
                  <span className="absolute right-4 bottom-4 grid size-9 place-items-center rounded-full bg-white/90 text-[#111816] opacity-0 shadow-sm backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Expand aria-hidden className="size-4" />
                  </span>
                </ButtonControl>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Fullscreen Lightbox for concept views */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxImage.label ?? productName}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-[130] grid place-items-center bg-[#0a0f0e]/90 p-6 backdrop-blur-xl"
          >
            <ButtonControl
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close fullscreen view"
              className="absolute top-6 right-6 grid size-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X aria-hidden className="size-5" />
            </ButtonControl>
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative h-[78vh] w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white p-8"
            >
              <Image
                src={lightboxImage.src}
                alt={lightboxImage.alt}
                fill
                sizes="90vw"
                className="object-contain p-6 md:p-12"
              />
              {lightboxImage.label && (
                <p className="absolute bottom-5 left-6 rounded-full bg-[#111816] px-4 py-1.5 text-xs font-semibold text-white">
                  {lightboxImage.label}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
