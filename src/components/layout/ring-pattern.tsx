export function RingPattern({ inverse = false }: { inverse?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 right-[11%] -z-10 size-[34vw] -translate-y-1/2 rounded-full border outline outline-offset-[3vw] ${
        inverse
          ? "border-accent-light/15 outline-accent-light/15 max-md:top-32 max-md:-right-[15%] max-md:size-[70vw] max-md:outline-offset-[6vw]"
          : "border-accent/15 outline-accent/15 max-md:hidden"
      }`}
    />
  );
}
