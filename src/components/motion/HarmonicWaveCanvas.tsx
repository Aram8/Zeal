"use client";

import { useEffect, useRef } from "react";

type HarmonicWaveCanvasProps = {
  variant?: "light" | "dark" | "warm-dark";
  lineCount?: number;
  className?: string;
};

/**
 * Featherweight Architectural Wave Canvas:
 * Throttled to 30fps, DPR-capped at 1.5, coarse cubic-smooth segments,
 * local container hover only (zero global window listeners), and paused
 * immediately when off-screen.
 */
export default function HarmonicWaveCanvas({
  variant = "light",
  lineCount = 5,
  className = "",
}: HarmonicWaveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let isVisible = true;
    let lastDraw = 0;
    const FRAME_INTERVAL = 1000 / 30; // Smooth 30fps, minimal CPU/GPU load

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const pointer = {
      x: 0.5,
      targetX: 0.5,
      energy: 0,
      targetEnergy: 0,
    };

    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const parent = canvas.parentElement?.parentElement;
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0) return;
      pointer.targetX = (e.clientX - rect.left) / rect.width;
      pointer.targetEnergy = 1;
    };
    const onLeave = () => {
      pointer.targetEnergy = 0;
    };

    parent?.addEventListener("pointermove", onMove, { passive: true });
    parent?.addEventListener("pointerleave", onLeave, { passive: true });

    const drawFrame = (timeMs: number) => {
      const t = timeMs * 0.0006;
      pointer.x += (pointer.targetX - pointer.x) * 0.08;
      pointer.energy += (pointer.targetEnergy - pointer.energy) * 0.06;

      ctx.clearRect(0, 0, width, height);
      if (width <= 0 || height <= 0) return;

      const centerY = height * 0.55;
      const baseAmp = Math.min(height * 0.15, 56);
      const midIdx = Math.floor(lineCount / 2);
      const step = Math.max(14, Math.floor(width / 90));

      for (let i = 0; i < lineCount; i++) {
        const norm = lineCount > 1 ? i / (lineCount - 1) - 0.5 : 0;
        const focus = Math.max(0, 1 - Math.abs(norm) * 1.4);
        const alpha =
          variant === "light" ? 0.05 + focus * 0.1 : 0.07 + focus * 0.15;

        ctx.beginPath();
        ctx.lineWidth = i === midIdx ? 1.15 : 0.8;

        if (variant === "warm-dark" && i === midIdx) {
          ctx.strokeStyle = `rgba(232, 211, 176, ${alpha + 0.15})`;
        } else if (variant === "light") {
          ctx.strokeStyle = `rgba(10, 10, 10, ${alpha})`;
        } else {
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        }

        for (let x = 0; x <= width; x += step) {
          const u = x / width;
          const envelope = Math.sin(u * Math.PI);
          const dx = u - pointer.x;
          const boost = 1 + pointer.energy * 0.45 * Math.exp(-dx * dx * 16);

          const wave =
            Math.sin(u * Math.PI * 2.8 + t + i * 0.35) +
            0.3 * Math.sin(u * Math.PI * 5.6 - t * 1.2 + i * 0.5);

          const y =
            centerY + norm * baseAmp + wave * baseAmp * 0.38 * envelope * boost;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    if (reducedMotion) {
      drawFrame(1000);
    } else {
      const tick = (now: number) => {
        if (isVisible && now - lastDraw >= FRAME_INTERVAL) {
          lastDraw = now;
          drawFrame(now);
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      parent?.removeEventListener("pointermove", onMove);
      parent?.removeEventListener("pointerleave", onLeave);
    };
  }, [variant, lineCount]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block w-full h-full ${className}`}
    />
  );
}
