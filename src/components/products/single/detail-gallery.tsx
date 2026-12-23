"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Maximize2, Moon, Sun, X } from "lucide-react";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import styles from "./detail-gallery.module.css";

export type GalleryPhoto = { file: string; title: string; alt: string };
const number = (n: number) => String(n).padStart(2, "0");

export function DetailGallery({
  name,
  photos,
}: {
  name: string;
  photos: GalleryPhoto[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [dark, setDark] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const current = photos[index];
  const label = (title: string, i: number) =>
    i === 0 && title.trim().toLowerCase() === name.trim().toLowerCase()
      ? "Perspective"
      : title;
  const multiple = photos.length > 1;
  // The studio exports include both complete silhouettes and edge-to-edge crops.
  const render = current.file.includes("/onespace-renders/");
  const whole =
    /^(perspective|front elevation|wood finish|open doors|top view|end view|front perspective|side perspective|top perspective|rear perspective|dual display stand|front view|side view|rear view|side profile|side elevation|elevated view)$/i.test(
      current.title,
    );

  useEffect(() => {
    if (expanded) dialog.current?.showModal();
  }, [expanded]);

  function step(by: number) {
    setIndex((i) => (i + by + photos.length) % photos.length);
  }

  useEffect(() => {
    const rail = strip.current;
    const item = rail?.children[index] as HTMLElement | undefined;
    if (!rail || !item) return;
    if (rail.scrollWidth > rail.clientWidth) {
      rail.scrollLeft =
        item.offsetLeft - (rail.clientWidth - item.offsetWidth) / 2;
    } else if (rail.scrollHeight > rail.clientHeight) {
      rail.scrollTop =
        item.offsetTop - (rail.clientHeight - item.offsetHeight) / 2;
    }
  }, [index]);

  function onTouchEnd(event: TouchEvent) {
    const start = touch.current;
    touch.current = null;
    if (!start || !multiple) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.x;
    if (
      Math.abs(dx) > 45 &&
      Math.abs(dx) > Math.abs(end.clientY - start.y) * 1.5
    )
      step(dx < 0 ? 1 : -1);
  }

  const controls = multiple && (
    <div className={styles.controls}>
      <span className={styles.count}>
        {number(index + 1)} <span>/ {number(photos.length)}</span>
      </span>
      <button
        type="button"
        aria-label="Previous image"
        onClick={() => step(-1)}
      >
        <ArrowLeft />
      </button>
      <button type="button" aria-label="Next image" onClick={() => step(1)}>
        <ArrowRight />
      </button>
    </div>
  );

  function scene(full: boolean) {
    return (
      <div
        className={styles.stage}
        data-dark={dark}
        data-wide={/\/onespace-(nexus|forum|flexi|core)-/.test(current.file)}
        data-framing={render ? (whole ? "whole" : "detail") : "original"}
        onTouchStart={(e) => {
          touch.current =
            e.touches.length === 1
              ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
              : null;
        }}
        onTouchEnd={onTouchEnd}
      >
        <div className={styles.art} key={current.file}>
          <Image
            fill
            src={current.file}
            alt={current.alt}
            unoptimized={current.file.includes("/onespace-renders/")}
            sizes={full ? "100vw" : "90vw"}
            draggable={false}
          />
        </div>
        {!full && (
          <button
            className={styles.enlarge}
            type="button"
            aria-label={"Enlarge " + current.title}
            aria-haspopup="dialog"
            onClick={() => setExpanded(true)}
          >
            <Maximize2 />
          </button>
        )}
        {full && (
          <button
            className={styles.enlarge}
            type="button"
            aria-label="Close gallery"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        )}
        <div
          className={styles.lights}
          role="group"
          aria-label="Studio lighting"
        >
          <button
            type="button"
            aria-label="Light studio"
            title="Light studio"
            aria-pressed={!dark}
            onClick={() => setDark(false)}
          >
            <Sun />
          </button>
          <button
            type="button"
            aria-label="Dark studio"
            title="Dark studio"
            aria-pressed={dark}
            onClick={() => setDark(true)}
          >
            <Moon />
          </button>
        </div>
        {full && (
          <div className={styles.caption} aria-live="polite">
            <small translate="no">{name}</small>
            {label(current.title, index)}
          </div>
        )}
        {full && controls}
      </div>
    );
  }

  return (
    <section
      id="gallery"
      data-compact={photos.length <= 3}
      aria-labelledby="detail-gallery-title"
      className={"site-content " + styles.gallery}
      onKeyDown={(e) => {
        if (!multiple || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        const by = e.key === "ArrowRight" ? 1 : -1;
        const rail = strip.current;
        if (rail?.contains(e.target as Node)) {
          const next = (index + by + photos.length) % photos.length;
          (rail.children[next] as HTMLElement).focus({ preventScroll: true });
        }
        step(by);
      }}
    >
      <div className={styles.heading}>
        <p className={styles.eyebrow}>Product gallery</p>
        <h2 translate="no" id="detail-gallery-title">
          {name}
        </h2>
      </div>
      {scene(false)}
      <div className={styles.navigation}>
        <div className={styles.view} aria-live="polite" aria-atomic="true">
          <span>
            {number(index + 1)} / {number(photos.length)}
          </span>
          <p>{label(current.title, index)}</p>
        </div>
        {controls}
      </div>
      {multiple && (
        <div
          className={styles.strip}
          ref={strip}
          data-many={photos.length > 12}
          role="group"
          aria-label="Product views"
        >
          {photos.map(({ file, title }, i) => (
            <button
              key={file}
              type="button"
              aria-label={"View " + (i + 1) + ": " + title}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              title={title}
            >
              <span className={styles.thumb}>
                <Image
                  src={file}
                  alt=""
                  fill
                  sizes="144px"
                  draggable={false}
                  unoptimized={file.includes("/onespace-renders/")}
                />
              </span>
              {photos.length <= 3 && (
                <span className={styles.option}>{label(title, i)}</span>
              )}
            </button>
          ))}
        </div>
      )}
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={name + " gallery"}
        onClose={() => setExpanded(false)}
      >
        {expanded && scene(true)}
      </dialog>
    </section>
  );
}
