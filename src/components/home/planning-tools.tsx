"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  X,
  DraftingCompass,
  Armchair,
  Cable,
  Files,
  ClipboardList,
} from "lucide-react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { routes } from "@/lib/routes";
import styles from "./planning-tools.module.css";

const steps = [
  {
    icon: DraftingCompass,
    title: "Plan the room",
    summary: "Check the floor plan, sightlines and equipment locations.",
    detail:
      "Share your room dimensions, seating layout and display sizes. The design team can help you check viewing angles, clearances and access to power before you choose furniture.",
    action: "Design support",
    href: routes.designSupport,
  },
  {
    icon: Armchair,
    title: "Choose furniture",
    summary: "Compare models and save options for your project.",
    detail:
      "Select the furniture for each room and review the available configurations. Save your selections together so you can refer to the same list when requesting a quote.",
    action: "Product configurator",
    href: routes.configure,
  },
  {
    icon: Cable,
    title: "Add accessories",
    summary: "Match mounts, shelves and cable trays to your equipment.",
    detail:
      "Check the camera position, shelf dimensions and cable routes against your equipment list. Include power modules and mounting hardware where needed.",
    action: "Accessories",
    href: routes.accessories,
  },
  {
    icon: Files,
    title: "Check the drawings",
    summary: "Review dimensions and installation details with your team.",
    detail:
      "Use the brochures to cross-check model names and dimensions. Request product drawings, data sheets or BIM files to coordinate the installation with your architect and AV team.",
    action: "Resource library",
    href: routes.resources,
  },
  {
    icon: ClipboardList,
    title: "Request a quote",
    summary: "Share your selections, quantities and target installation date.",
    detail:
      "Send your model list, room count, delivery location and preferred installation date. Include any access restrictions or open design questions so the team can address them in your quote.",
    action: "Discuss your project",
    href: routes.contact,
  },
];

const curve =
  "M100 36 C200 -20 200 60 300 116 C400 172 400 92 500 36 C600 -20 600 60 700 116 C800 172 800 92 900 36";
const number = (i: number) => String(i + 1).padStart(2, "0");

function Wave({ progress }: { progress: MotionValue<number> }) {
  const path = useRef<SVGPathElement>(null);
  const plane = useRef<SVGGElement>(null);
  const verticalPosition = useTransform(progress, [0, 1], ["0%", "100%"]);
  useEffect(() => {
    const line = path.current,
      marker = plane.current;
    if (!line || !marker) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const length = line.getTotalLength();
    const draw = (t: number) => {
      if (!desktop.matches) return;
      t = Math.min(1, Math.max(0, t));
      const point = line.getPointAtLength(t * length);
      const before = line.getPointAtLength(t * length - 1);
      const after = line.getPointAtLength(t * length + 1);
      const angle = Math.atan2(after.y - before.y, after.x - before.x);
      line.style.strokeDashoffset = String(1 - t);
      marker.setAttribute(
        "transform",
        `translate(${point.x} ${point.y}) rotate(${(angle * 180) / Math.PI})`,
      );
    };
    const redraw = () => draw(progress.get());
    redraw();
    desktop.addEventListener("change", redraw);
    const unsubscribe = progress.on("change", draw);
    return () => {
      desktop.removeEventListener("change", redraw);
      unsubscribe();
    };
  }, [progress]);
  return (
    <>
      <div className={styles.rail} aria-hidden="true">
        <motion.div className={styles.fill} style={{ scaleY: progress }} />
        <motion.span className={styles.carrier} style={{ y: verticalPosition }}>
          <span className={styles.pointer}>
            <ArrowRight size={17} strokeWidth={2} />
          </span>
        </motion.span>
      </div>
      <svg
        aria-hidden="true"
        className={styles.wave}
        viewBox="0 0 1000 152"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d={curve}
          stroke="currentColor"
          strokeOpacity=".35"
          strokeWidth="2"
          strokeDasharray="6 8"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={curve}
          ref={path}
          pathLength="1"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray="1"
          strokeDashoffset="1"
        />
        <g ref={plane} transform="translate(100 36)">
          <path
            d="M14 0 -11 -10 -6 0 -11 10Z"
            fill="currentColor"
            stroke="white"
            strokeWidth="1.4"
          />
        </g>
      </svg>
    </>
  );
}

export function PlanningTools() {
  const timeline = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timeline,
    offset: ["start 72%", "end 38%"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 155,
    damping: 25,
    mass: 0.85,
    restDelta: 0.00005,
    restSpeed: 0.0005,
  });
  const reduced = useReducedMotion();
  const [active, setActive] = useState(steps.length - 1);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = steps[active]!;
  return (
    <section
      id="resources"
      aria-labelledby="resources-title"
      className={styles.resources}
    >
      <div className="mx-auto w-[90%]">
        <p className={styles.eyebrow}>Project resources</p>
        <h2 id="resources-title" className="type-h2 mt-3 tracking-tight">
          Plan your installation{" "}
          <em className="text-accent block font-serif md:inline">
            in five steps.
          </em>
        </h2>
        <p className="text-ink-muted mt-4 text-base lg:text-lg">
          Explore the tools you need to go from floor plan to quote.
        </p>
        <div ref={timeline} className={styles.timeline}>
          <Wave progress={reduced ? scrollYProgress : smooth} />
          {steps.map((step, i) => (
            <button
              key={step.href}
              type="button"
              className={styles.step}
              aria-haspopup="dialog"
              onClick={() => {
                setActive(i);
                dialog.current?.showModal();
              }}
            >
              <span className={styles.node} aria-hidden="true" />
              <span className={styles.card}>
                <span className={styles.icon}>
                  <step.icon size={22} strokeWidth={1.55} aria-hidden />
                </span>
                <span className={styles.number}>
                  <span>Step </span>
                  {number(i)}
                </span>
                <span className={styles.title}>{step.title}</span>
                <span className={styles.summary}>{step.summary}</span>
                <ArrowUpRight className={styles.arrow} size={18} aria-hidden />
              </span>
            </button>
          ))}
        </div>
      </div>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="resource-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className={styles.sheet}>
          <button
            type="button"
            aria-label="Close"
            className="absolute top-5 right-5 grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20"
            onClick={() => dialog.current?.close()}
          >
            <X size={19} />
          </button>
          <div aria-live="polite">
            <div key={active} className={styles.detail}>
              <p className="type-eyebrow text-emerald-200">
                Step {number(active)} of {number(steps.length - 1)}
              </p>
              <h3 id="resource-title" className="mt-6 text-3xl tracking-tight">
                {current.title}
              </h3>
              <p className="mt-4 leading-relaxed text-white/85">
                {current.detail}
              </p>
              <Link
                className="bg-accent-light text-brand-950 mt-6 flex items-center justify-between gap-2 rounded-xl px-4 py-3"
                href={current.href}
                onClick={() => dialog.current?.close()}
              >
                {current.action}
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              disabled={active === 0}
              onClick={() => setActive(active - 1)}
            >
              <ArrowLeft size={16} /> Previous
            </button>
            <button
              type="button"
              disabled={active === steps.length - 1}
              onClick={() => setActive(active + 1)}
            >
              Next <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
