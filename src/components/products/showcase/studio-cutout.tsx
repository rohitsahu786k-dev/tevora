"use client";

import Image from "next/image";
import { useRef } from "react";

// Only mask the neutral studio backdrop connected to the outer edge.
// This keeps white screens, worktops and labels inside the silhouette.
function drawCutout(image: HTMLImageElement, canvas: HTMLCanvasElement | null) {
  if (!canvas || !image.naturalWidth || !image.naturalHeight) return;
  const context = canvas.getContext("2d");
  if (!context) return;
  const width = Math.min(1400, image.naturalWidth);
  const height = Math.round((width * image.naturalHeight) / image.naturalWidth);
  canvas.width = width;
  canvas.height = height;
  context.drawImage(image, 0, 0, width, height);
  const frame = context.getImageData(0, 0, width, height);
  const pixels = frame.data;
  // Preserve native transparency, including soft contact shadows.
  if (pixels[3] === 0 && pixels[pixels.length - 1] === 0) {
    image.style.opacity = "0";
    return;
  }
  const queue = new Uint32Array(width * height);
  let count = 0;
  function visit(index: number, from?: number) {
    const offset = index * 4;
    if (!pixels[offset + 3]) return;
    const r = pixels[offset],
      g = pixels[offset + 1],
      b = pixels[offset + 2];
    const low = Math.min(r, g, b);
    if (low < 135 || Math.max(r, g, b) - low > 22) return;
    // Follow gradual floor shadows but stop at the product outline.
    if (from !== undefined) {
      const row = width * 4;
      if (
        Math.abs(pixels[offset + 1 - row] - pixels[offset + 1 + row]) > 5 ||
        Math.abs(pixels[offset - 3] - pixels[offset + 5]) > 5 ||
        Math.abs(pixels[from * 4 + 1] - g) > 4
      )
        return;
    }
    pixels[offset + 3] = 0;
    queue[count++] = index;
  }
  for (let x = 0; x < width; x++) {
    visit(x);
    visit((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    visit(y * width);
    visit((y + 1) * width - 1);
  }
  for (let i = 0; i < count; i++) {
    const index = queue[i];
    if (index % width) visit(index - 1, index);
    if ((index + 1) % width) visit(index + 1, index);
    if (index >= width) visit(index - width, index);
    if (index < width * (height - 1)) visit(index + width, index);
  }
  // Feather the fringe without erasing dark, fine details such as chair legs.
  function soften(index: number) {
    const offset = index * 4;
    const light = Math.min(
      pixels[offset],
      pixels[offset + 1],
      pixels[offset + 2],
    );
    pixels[offset + 3] = Math.min(pixels[offset + 3], (255 - light) * 2);
  }
  for (let i = 0; i < count; i++) {
    const index = queue[i];
    if (index % width) soften(index - 1);
    if ((index + 1) % width) soften(index + 1);
    if (index >= width) soften(index - width);
    if (index < width * (height - 1)) soften(index + width);
  }
  context.putImageData(frame, 0, 0);
  image.style.opacity = "0";
}

export function StudioCutout({ src, alt }: { src: string; alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // This wall-mounted unit has a white top against a white wall.
  // Keep the outline bound to the 3:2 source, independent of the CTA size.
  if (src.endsWith("/NEXUS WALL.png")) {
    return (
      <div className="absolute inset-0 grid place-items-center drop-shadow-2xl">
        <Image
          src={src}
          alt={alt}
          width={1536}
          height={1024}
          sizes="(min-width:1024px) 46vw, 100vw"
          className="h-auto w-full"
          style={{
            clipPath:
              "polygon(9.2% 38.5%,9.6% 38%,9.6% 36.8%,83.4% 32.4%,83.4% 33.5%,94.4% 35.9%,94.2% 55.4%,13.6% 66.9%,9.2% 60.4%)",
          }}
        />
      </div>
    );
  }
  return (
    <div key={src} className="absolute inset-0 drop-shadow-2xl">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width:1024px) 46vw, 100vw"
        className="object-contain"
        onLoad={(event) => drawCutout(event.currentTarget, canvas.current)}
      />
      <canvas
        ref={canvas}
        aria-hidden
        className="absolute inset-0 size-full object-contain"
      />
    </div>
  );
}
