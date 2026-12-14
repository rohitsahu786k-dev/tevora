"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Fade-and-rise on first view. Props are identical on server and client (no
 * reduced-motion branching), so hydration always matches; the site's
 * MotionConfig (reducedMotion="user") removes the movement when requested.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  amount = 0.2,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  amount?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
