"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function FadeIn({
  children,
  delay = 0,
  y = 18,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.65,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Minimalist 5-element line-array frequency motif inspired by K-array columns.
 */
export function LineArrayBars({
  active = false,
  warm = false,
  className = "",
}: {
  active?: boolean;
  warm?: boolean;
  className?: string;
}) {
  const heights = [45, 95, 60, 82, 50];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-1 h-5 ${className}`}
    >
      {heights.map((h, idx) => (
        <span
          key={idx}
          style={{
            height: `${h}%`,
            transitionDelay: `${idx * 35}ms`,
          }}
          className={`w-[2px] rounded-full transition-all duration-500 ${
            warm
              ? "bg-[#e8d3b0]"
              : "bg-current"
          } ${
            active
              ? "opacity-90 scale-y-110"
              : "opacity-35 group-hover:opacity-90 group-hover:scale-y-110"
          }`}
        />
      ))}
    </span>
  );
}

/**
 * Architectural hairline divider with center acoustic waveform node.
 */
export function AcousticDivider({
  dark = false,
  className = "",
}: {
  dark?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const strokeColor = dark ? "rgba(255,255,255,0.22)" : "rgba(10,10,10,0.16)";

  return (
    <div
      aria-hidden="true"
      className={`w-full flex items-center gap-4 overflow-hidden ${className}`}
    >
      <div
        className={`h-px flex-1 ${dark ? "bg-white/15" : "bg-black/10"}`}
      />
      <motion.svg
        width="84"
        height="18"
        viewBox="0 0 84 18"
        fill="none"
        initial={reduced ? false : { opacity: 0.35, scaleX: 0.85 }}
        whileInView={reduced ? undefined : { opacity: 1, scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <path
          d="M0 9 H18 C22 9, 24 2, 28 2 C32 2, 34 16, 38 16 C42 16, 44 4, 48 4 C52 4, 54 13, 58 13 C61 13, 63 9, 66 9 H84"
          stroke={strokeColor}
          strokeWidth="1.15"
        />
      </motion.svg>
      <div
        className={`h-px flex-1 ${dark ? "bg-white/15" : "bg-black/10"}`}
      />
    </div>
  );
}
