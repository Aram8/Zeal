"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

type ProjectGalleryCarouselProps = {
  images: string[];
  title: string;
};

export default function ProjectGalleryCarousel({
  images,
  title,
}: ProjectGalleryCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const lightboxRef = useRef<HTMLDialogElement | null>(null);
  const lightboxBoxRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [settledAnnouncement, setSettledAnnouncement] = useState("");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null
  );

  const total = images.length;

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track || total === 0) return;
      const wrapped = ((index % total) + total) % total;
      const targetEl = track.children[wrapped] as HTMLElement | undefined;
      if (!targetEl) return;

      setActiveIndex(wrapped);
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      track.scrollTo({
        left: targetEl.offsetLeft,
        behavior: reduced ? "instant" : "smooth",
      });
    },
    [total]
  );

  // Live active-marker sync + settled announcement (Modern Web Guidance carousel)
  useEffect(() => {
    const track = trackRef.current;
    if (!track || total <= 1) return;

    let rafId = 0;
    let settleTimer: number | undefined;

    const computeNearestIndex = () => {
      const w = Math.max(1, track.clientWidth);
      return Math.min(total - 1, Math.max(0, Math.round(track.scrollLeft / w)));
    };

    const onSettled = () => {
      const idx = computeNearestIndex();
      setActiveIndex(idx);
      setSettledAnnouncement(`Image ${idx + 1} of ${total}`);
    };

    const supportsScrollEnd = "onscrollend" in track;

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          const idx = computeNearestIndex();
          setActiveIndex((prev) => (prev === idx ? prev : idx));
        });
      }

      if (!supportsScrollEnd) {
        clearTimeout(settleTimer);
        settleTimer = window.setTimeout(onSettled, 140);
      }
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener("scrollend", onSettled, { passive: true });
    }

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(settleTimer);
      track.removeEventListener("scroll", onScroll);
      if (supportsScrollEnd) {
        track.removeEventListener("scrollend", onSettled);
      }
    };
  }, [total]);

  // Lightbox open/close + Safari closedby="any" fallback + keyboard navigation
  const openLightbox = (idx: number) => {
    const dlg = lightboxRef.current;
    if (!dlg) return;
    setLightboxIndex(idx);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setLightboxOpen(true);
    if (!dlg.open) {
      dlg.showModal();
    }
  };

  const closeLightbox = useCallback(() => {
    const dlg = lightboxRef.current;
    if (dlg?.open) dlg.close();
    setLightboxOpen(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const stepLightbox = useCallback(
    (delta: number) => {
      if (total <= 1) return;
      setZoom(1);
      setPan({ x: 0, y: 0 });
      setLightboxIndex((prev) => {
        const next = ((prev + delta) % total + total) % total;
        scrollToSlide(next);
        return next;
      });
    },
    [total, scrollToSlide]
  );

  useEffect(() => {
    const dlg = lightboxRef.current;
    if (!dlg) return;

    const handleCloseEvent = () => {
      setLightboxOpen(false);
      setZoom(1);
      setPan({ x: 0, y: 0 });
    };

    dlg.addEventListener("close", handleCloseEvent);
    return () => dlg.removeEventListener("close", handleCloseEvent);
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === "+" || e.key === "=") {
        setZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))));
      } else if (e.key === "-") {
        setZoom((z) => {
          const next = Math.max(1, Number((z - 0.5).toFixed(1)));
          if (next === 1) setPan({ x: 0, y: 0 });
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, stepLightbox]);

  if (total === 0) return null;

  const toggleZoom = () => {
    setZoom((prev) => {
      if (prev > 1) {
        setPan({ x: 0, y: 0 });
        return 1;
      }
      return 2;
    });
  };

  return (
    <>
      <section
        aria-roledescription="carousel"
        aria-label={`${title} photo gallery`}
        className="space-y-4"
      >
        <div className="relative rounded-2xl border border-black/12 bg-[#0a0a0a] overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
          {/* Controls Before Track in DOM Order */}
          {total > 1 && (
            <div className="pointer-events-none absolute inset-y-0 left-0 right-0 z-20 flex items-center justify-between px-3 md:px-5">
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex - 1)}
                aria-label="Previous image"
                style={{ touchAction: "manipulation" }}
                className="pointer-events-auto w-11 h-11 md:w-12 md:h-12 rounded-full bg-black/75 text-white border border-white/20 hover:bg-white hover:text-black transition-colors flex items-center justify-center shadow-lg cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex + 1)}
                aria-label="Next image"
                style={{ touchAction: "manipulation" }}
                className="pointer-events-auto w-11 h-11 md:w-12 md:h-12 rounded-full bg-black/75 text-white border border-white/20 hover:bg-white hover:text-black transition-colors flex items-center justify-center shadow-lg cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Top Bar: Slide Counter & Fullscreen Trigger */}
          <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex items-center justify-between">
            <span className="px-3 py-1.5 rounded-full bg-black/75 backdrop-blur-xs text-white text-xs font-mono tracking-widest border border-white/15">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>

            <button
              type="button"
              onClick={() => openLightbox(activeIndex)}
              aria-label="Open full-screen zoomable view"
              style={{ touchAction: "manipulation" }}
              className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-black/75 backdrop-blur-xs text-white text-xs font-bold uppercase tracking-wider border border-white/20 hover:bg-white hover:text-black transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Full Screen</span>
            </button>
          </div>

          {/* Native Horizontal Scroll-Snap Track */}
          <div
            ref={trackRef}
            tabIndex={0}
            role="group"
            aria-label="Gallery slides"
            style={{
              overscrollBehaviorX: "contain",
              touchAction: "manipulation",
              scrollbarWidth: "none",
            }}
            className="flex overflow-x-auto snap-x snap-mandatory [&::-webkit-scrollbar]:hidden"
          >
            {images.map((src, idx) => (
              <div
                key={src + idx}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${total}`}
                className="relative flex-[0_0_100%] snap-center aspect-[16/10] max-h-[74svh] bg-[#0a0a0a] cursor-zoom-in"
                onClick={() => openLightbox(idx)}
              >
                <Image
                  src={src}
                  alt={`${title} — Image ${idx + 1}`}
                  fill
                  priority={idx === 0}
                  loading={idx === 0 ? undefined : "lazy"}
                  sizes="(max-width: 1280px) 100vw, 1240px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Visually Hidden Polite Status Region */}
        <p className="visually-hidden" role="status" aria-live="polite">
          {settledAnnouncement}
        </p>

        {/* Thumbnail & Slide Marker Strip */}
        {total > 1 && (
          <nav
            aria-label="Choose a photo"
            className="flex items-center gap-3 overflow-x-auto py-1"
          >
            {images.map((src, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={src + idx}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`Go to image ${idx + 1}`}
                  aria-current={isCurrent ? "true" : undefined}
                  style={{ touchAction: "manipulation" }}
                  className={`relative shrink-0 w-24 sm:w-32 aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    isCurrent
                      ? "border-black ring-2 ring-black/20 scale-[1.02] opacity-100"
                      : "border-transparent opacity-55 hover:opacity-90"
                  }`}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="128px"
                    className="object-cover"
                    loading="lazy"
                  />
                </button>
              );
            })}
          </nav>
        )}
      </section>

      {/* Top-Layer Native <dialog> Full-Screen Zoomable Lightbox */}
      <dialog
        ref={lightboxRef}
        {...({ closedby: "any" } as Record<string, string>)}
        aria-label={`${title} full-screen viewer`}
        onClick={(e) => {
          // Safari / non-closedby light-dismiss fallback when clicking backdrop/empty stage
          if (
            lightboxBoxRef.current &&
            !lightboxBoxRef.current.contains(e.target as Node)
          ) {
            closeLightbox();
          }
        }}
        className="fixed inset-0 m-0 p-0 w-screen h-svh max-w-none max-h-none bg-black/95 text-white border-0 backdrop:bg-black/90 overflow-hidden"
      >
        {lightboxOpen && (
          <div className="w-full h-full flex flex-col justify-between select-none">
            {/* Top Toolbar */}
            <div className="relative z-30 flex items-center justify-between px-4 md:px-8 py-4 bg-gradient-to-b from-black/80 to-transparent">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono uppercase tracking-widest text-white/75">
                  {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                  {String(total).padStart(2, "0")}
                </span>
                <span className="hidden sm:inline text-sm font-semibold text-white/90 truncate max-w-md">
                  {title}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setZoom((z) => {
                      const next = Math.max(1, Number((z - 0.5).toFixed(1)));
                      if (next === 1) setPan({ x: 0, y: 0 });
                      return next;
                    })
                  }
                  disabled={zoom <= 1}
                  aria-label="Zoom out"
                  className="w-10 h-10 rounded-full border border-white/20 bg-white/10 hover:bg-white hover:text-black disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono w-11 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))))
                  }
                  disabled={zoom >= 2.5}
                  aria-label="Zoom in"
                  className="w-10 h-10 rounded-full border border-white/20 bg-white/10 hover:bg-white hover:text-black disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close full screen"
                  autoFocus
                  className="ml-2 w-10 h-10 rounded-full border border-white/25 bg-white text-black hover:bg-white/85 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Center Zoom & Pan Stage */}
            <div className="relative flex-grow flex items-center justify-center overflow-hidden px-4 md:px-16">
              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous image"
                    className="absolute left-3 md:left-6 z-30 w-12 h-12 rounded-full bg-white/10 border border-white/20 hover:bg-white hover:text-black flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    aria-label="Next image"
                    className="absolute right-3 md:right-6 z-30 w-12 h-12 rounded-full bg-white/10 border border-white/20 hover:bg-white hover:text-black flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}

              <div
                ref={lightboxBoxRef}
                onDoubleClick={toggleZoom}
                onClick={(e) => {
                  // Single click toggles zoom when not dragging
                  if (!dragStartRef.current && e.detail === 1 && zoom === 1) {
                    toggleZoom();
                  }
                }}
                onPointerDown={(e) => {
                  if (zoom <= 1) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  dragStartRef.current = {
                    x: e.clientX,
                    y: e.clientY,
                    panX: pan.x,
                    panY: pan.y,
                  };
                }}
                onPointerMove={(e) => {
                  if (!dragStartRef.current || zoom <= 1) return;
                  const dx = e.clientX - dragStartRef.current.x;
                  const dy = e.clientY - dragStartRef.current.y;
                  setPan({
                    x: dragStartRef.current.panX + dx,
                    y: dragStartRef.current.panY + dy,
                  });
                }}
                onPointerUp={() => {
                  dragStartRef.current = null;
                }}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transition: dragStartRef.current
                    ? "none"
                    : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className={`relative w-full max-w-6xl h-[76svh] ${
                  zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
                }`}
              >
                <Image
                  src={images[lightboxIndex]}
                  alt={`${title} — Full screen ${lightboxIndex + 1}`}
                  fill
                  sizes="100vw"
                  priority
                  draggable={false}
                  className="object-contain"
                />
              </div>
            </div>

            {/* Bottom Thumbnail Bar */}
            {total > 1 && (
              <div className="relative z-30 flex items-center justify-center gap-2.5 px-4 py-4 bg-gradient-to-t from-black/80 to-transparent overflow-x-auto">
                {images.map((src, idx) => (
                  <button
                    key={src + idx}
                    type="button"
                    onClick={() => {
                      setLightboxIndex(idx);
                      setZoom(1);
                      setPan({ x: 0, y: 0 });
                      scrollToSlide(idx);
                    }}
                    aria-label={`View image ${idx + 1}`}
                    aria-current={idx === lightboxIndex ? "true" : undefined}
                    className={`relative w-16 sm:w-20 aspect-[16/10] rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                      idx === lightboxIndex
                        ? "border-white scale-105 opacity-100"
                        : "border-transparent opacity-45 hover:opacity-85"
                    }`}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
