"use client";

import { ButtonControl } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/**
 * Horizontal card carousel with smooth mouse-wheel, click-and-drag,
 * touch/trackpad, and arrow-button scrolling.
 *
 * Uses physics-damped requestAnimationFrame interpolation for wheel and arrow
 * input without CSS scroll-snap fighting the mouse wheel.
 */
export function CardRail({
  label,
  groups,
  children,
  className,
  autoScroll = false,
  autoScrollInterval = 3600,
  offsetControls = false,
  showPlaybackControl = true,
}: {
  label: string;
  groups?: string[];
  children: ReactNode;
  className?: string;
  autoScroll?: boolean;
  autoScrollInterval?: number;
  offsetControls?: boolean;
  showPlaybackControl?: boolean;
}) {
  const [group, setGroup] = useState("");
  const filters = [...new Set(groups)];
  const ref = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [autoPaused, setAutoPaused] = useState(false);
  const autoDirection = useRef<1 | -1>(1);

  const dragState = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({ active: false, startX: 0, startScrollLeft: 0, moved: false });

  // Smooth target-based scroll loop for wheel & arrow buttons.
  const smoothScroll = useRef<{
    frame: number | null;
    target: number | null;
  }>({ frame: null, target: null });

  const stopSmoothScroll = useCallback(() => {
    if (smoothScroll.current.frame !== null) {
      cancelAnimationFrame(smoothScroll.current.frame);
      smoothScroll.current.frame = null;
    }
    smoothScroll.current.target = null;
  }, []);

  const animateToTarget = useCallback(
    (nextTarget: number) => {
      const element = ref.current;
      if (!element) return;
      const max = Math.max(0, element.scrollWidth - element.clientWidth);
      const clamped = Math.min(max, Math.max(0, nextTarget));

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        stopSmoothScroll();
        element.scrollLeft = clamped;
        return;
      }

      smoothScroll.current.target = clamped;

      if (smoothScroll.current.frame !== null) return;

      const step = () => {
        const el = ref.current;
        const target = smoothScroll.current.target;
        if (!el || target === null) {
          smoothScroll.current.frame = null;
          return;
        }
        const diff = target - el.scrollLeft;
        if (Math.abs(diff) <= 4) {
          el.scrollLeft = target;
          smoothScroll.current.frame = null;
          smoothScroll.current.target = null;
          return;
        }
        el.scrollLeft += diff * 0.16;
        smoothScroll.current.frame = requestAnimationFrame(step);
      };

      smoothScroll.current.frame = requestAnimationFrame(step);
    },
    [stopSmoothScroll],
  );

  const update = useCallback(() => {
    const element = ref.current;
    if (!element) return;
    const max = element.scrollWidth - element.clientWidth;
    setEdges({
      start: element.scrollLeft <= 4,
      end: element.scrollLeft >= max - 4,
    });
    setProgress(
      max > 0 ? Math.min(1, Math.max(0, element.scrollLeft / max)) : 0,
    );
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);

    // Smooth mouse-wheel horizontal scrolling over the carousel.
    // Once at the start/end edge, release scroll back to the page naturally.
    const onWheel = (event: WheelEvent) => {
      const max = element.scrollWidth - element.clientWidth;
      if (max <= 4 || event.ctrlKey || event.metaKey) return;

      // Normalize delta across mouse wheels (lines vs pixels).
      const multiplier =
        event.deltaMode === 1 ? 36 : event.deltaMode === 2 ? 320 : 1;
      const rawDelta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX * multiplier
          : event.deltaY * multiplier;

      if (Math.abs(rawDelta) < 0.5) return;

      const currentBase = smoothScroll.current.target ?? element.scrollLeft;
      const goingRight = rawDelta > 0;
      const atStart = currentBase <= 1;
      const atEnd = currentBase >= max - 1;

      if ((goingRight && atEnd) || (!goingRight && atStart)) {
        return;
      }

      event.preventDefault();
      // Give each wheel notch a crisp, responsive horizontal glide (~1.8x).
      animateToTarget(currentBase + rawDelta * 1.8);
    };

    element.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      stopSmoothScroll();
      element.removeEventListener("scroll", update);
      element.removeEventListener("wheel", onWheel);
      observer.disconnect();
    };
  }, [animateToTarget, stopSmoothScroll, update, group]);

  const onMouseDown = (event: MouseEvent<HTMLUListElement>) => {
    if (event.button !== 0) return;
    const element = ref.current;
    if (!element) return;
    stopSmoothScroll();
    dragState.current = {
      active: true,
      startX: event.pageX,
      startScrollLeft: element.scrollLeft,
      moved: false,
    };
    setDragging(true);
  };

  useEffect(() => {
    if (!dragging) return;
    const element = ref.current;
    if (!element) return;

    const onMouseMove = (event: globalThis.MouseEvent) => {
      if (!dragState.current.active) return;
      const delta = event.pageX - dragState.current.startX;
      if (Math.abs(delta) > 5) dragState.current.moved = true;
      element.scrollLeft = dragState.current.startScrollLeft - delta * 1.25;
    };

    const endDrag = () => {
      dragState.current.active = false;
      setDragging(false);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", endDrag);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", endDrag);
    };
  }, [dragging]);

  const onClickCapture = (event: MouseEvent<HTMLUListElement>) => {
    if (dragState.current.moved) {
      event.preventDefault();
      event.stopPropagation();
      dragState.current.moved = false;
    }
  };

  const move = useCallback(
    (direction: 1 | -1) => {
      const element = ref.current;
      if (!element) return;
      const card = element.querySelector<HTMLElement>(":scope > li");
      const gap = parseFloat(getComputedStyle(element).columnGap) || 16;
      const step = card ? card.offsetWidth + gap : element.clientWidth * 0.75;
      const cards = offsetControls
        ? 1
        : Math.max(1, Math.floor(element.clientWidth / step));
      const base = smoothScroll.current.target ?? element.scrollLeft;
      animateToTarget(base + direction * step * cards);
    },
    [animateToTarget, offsetControls],
  );

  const { start, end } = edges;
  useEffect(() => {
    if (
      !autoScroll ||
      hovered ||
      focused ||
      autoPaused ||
      dragging ||
      (start && end)
    )
      return;
    const timer = window.setInterval(
      () => {
        const bounds = ref.current?.getBoundingClientRect();
        if (
          document.hidden ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
          !bounds ||
          bounds.bottom <= 0 ||
          bounds.top >= window.innerHeight
        )
          return;
        if (end) autoDirection.current = -1;
        else if (start) autoDirection.current = 1;
        move(autoDirection.current);
      },
      Math.max(1800, autoScrollInterval),
    );
    return () => window.clearInterval(timer);
  }, [
    autoPaused,
    autoScroll,
    autoScrollInterval,
    dragging,
    end,
    focused,
    hovered,
    move,
    start,
  ]);

  const arrow =
    "absolute top-[44%] z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-[#111816] shadow-[0_10px_28px_rgb(17_24_22/0.14)] ring-1 ring-black/8 backdrop-blur transition-[opacity,transform,background-color,color] duration-300 ease-out hover:scale-105 active:scale-95 hover:bg-[#111816] hover:text-white focus-visible:opacity-100 sm:grid";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
      className={cn("relative", className)}
    >
      {filters.length > 1 && (
        <div
          className="mb-6 flex gap-2 max-md:overflow-x-auto max-md:pb-2 md:flex-wrap max-md:[&>button]:shrink-0"
          role="group"
          aria-label="Filter by product family"
        >
          {["", ...filters].map((name) => (
            <ButtonControl
              key={name}
              type="button"
              aria-pressed={name === group}
              onClick={() => {
                stopSmoothScroll();
                setGroup(name);
                if (ref.current) ref.current.scrollLeft = 0;
              }}
              className="border-line min-h-11 rounded-full border px-4 text-sm aria-pressed:bg-[#111816] aria-pressed:text-white"
            >
              {name || "All models"}
            </ButtonControl>
          ))}
        </div>
      )}
      <ul
        ref={ref}
        onMouseDown={onMouseDown}
        onClickCapture={onClickCapture}
        className={cn(
          "flex [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain py-2 select-none [&::-webkit-scrollbar]:hidden",
          dragging ? "cursor-grabbing" : "cursor-grab",
        )}
      >
        {group && groups
          ? Children.toArray(children).filter(
              (_, index) => groups[index] === group,
            )
          : children}
      </ul>
      <ButtonControl
        type="button"
        onClick={() => move(-1)}
        aria-label="Previous"
        disabled={edges.start}
        className={cn(
          arrow,
          "-left-2 md:-left-5",
          offsetControls && "grid",
          edges.start &&
            (offsetControls ? "opacity-45" : "pointer-events-none opacity-0"),
        )}
      >
        <ChevronLeft aria-hidden className="size-5" />
      </ButtonControl>
      <ButtonControl
        type="button"
        onClick={() => move(1)}
        aria-label="Next"
        disabled={edges.end}
        className={cn(
          arrow,
          "-right-2 md:-right-5",
          offsetControls && "grid",
          edges.end &&
            (offsetControls ? "opacity-45" : "pointer-events-none opacity-0"),
        )}
      >
        <ChevronRight aria-hidden className="size-5" />
      </ButtonControl>

      {/* Subtle architectural scroll progress track */}
      {!(edges.start && edges.end) && (
        <div className="mt-5 flex items-center justify-between gap-4">
          <div
            aria-hidden
            className="h-[2px] flex-1 overflow-hidden rounded-full bg-current/20"
          >
            <div
              className="h-full rounded-full bg-current transition-[width] duration-150 ease-out motion-reduce:transition-none"
              style={{ width: `${Math.max(12, Math.round(progress * 100))}%` }}
            />
          </div>
          <span className="hidden font-mono text-[11px] tracking-wider uppercase opacity-75 sm:inline">
            Scroll or drag to browse
          </span>
          {autoScroll && showPlaybackControl && (
            <ButtonControl
              type="button"
              onClick={() => setAutoPaused((current) => !current)}
              className="inline-flex min-h-9 items-center gap-2 rounded-full border border-current/25 px-3 text-xs font-semibold transition-colors hover:border-current"
              aria-label={autoPaused ? "Resume carousel" : "Pause carousel"}
            >
              {autoPaused ? (
                <Play aria-hidden className="size-3.5" />
              ) : (
                <Pause aria-hidden className="size-3.5" />
              )}
              {autoPaused ? "Resume" : "Pause"}
            </ButtonControl>
          )}
        </div>
      )}
    </div>
  );
}
