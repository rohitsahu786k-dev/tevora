"use client";

import Link from "@/components/navigation/page-link";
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
import { useRef, useState } from "react";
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

export function PlanningTools() {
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
        <div className={styles.timeline}>
          <div className={styles.rail} aria-hidden="true" />
          <svg
            className={styles.wave}
            aria-hidden="true"
            viewBox="0 0 1000 152"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d={curve}
              stroke="currentColor"
              strokeOpacity=".55"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="0.1 8"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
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
