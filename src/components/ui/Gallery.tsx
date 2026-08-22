"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { CarImage } from "@/types";
import { cn } from "@/lib/utils";

/**
 * Interactive gallery: thumbnail strip, fullscreen lightbox, keyboard
 * navigation (arrows/escape) and touch swipe. Images lazy-load.
 */
export function Gallery({ images }: { images: CarImage[] }) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const prev = useCallback(
    () => setActive((i) => (i - 1 + images.length) % images.length),
    [images.length],
  );
  const next = useCallback(
    () => setActive((i) => (i + 1) % images.length),
    [images.length],
  );

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, prev, next]);

  if (images.length === 0) return null;
  const current = images[active];

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 48) (delta > 0 ? prev : next)();
    touchStartX.current = null;
  };

  return (
    <div>
      {/* Main image */}
      <button
        className="group relative block w-full overflow-hidden rounded-2xl border border-carbon-700"
        onClick={() => setLightbox(true)}
        data-cursor="pointer"
        aria-label="Open image fullscreen"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={current.id}
            src={current.url}
            alt={current.alt}
            loading="lazy"
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="aspect-[16/9] w-full object-cover"
          />
        </AnimatePresence>
        <span className="absolute bottom-4 right-4 rounded-full px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-steel-200 glass opacity-0 transition-opacity group-hover:opacity-100">
          Fullscreen
        </span>
      </button>

      {/* Thumbnails */}
      <div className="mt-3 flex gap-3 overflow-x-auto pb-1" role="tablist" aria-label="Gallery thumbnails">
        {images.map((image, index) => (
          <button
            key={image.id}
            role="tab"
            aria-selected={index === active}
            aria-label={image.alt}
            onClick={() => setActive(index)}
            data-cursor="pointer"
            className={cn(
              "relative aspect-[16/10] w-24 flex-shrink-0 overflow-hidden rounded-lg border transition-all sm:w-28",
              index === active
                ? "border-accent-500 opacity-100"
                : "border-carbon-700 opacity-50 hover:opacity-90",
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.url} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-carbon-950/95 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Image gallery fullscreen"
            onClick={() => setLightbox(false)}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <motion.img
              key={current.id}
              src={current.url}
              alt={current.alt}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35 }}
              className="max-h-[85vh] max-w-full rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={() => setLightbox(false)}
              aria-label="Close gallery"
              className="absolute right-5 top-5 flex size-11 items-center justify-center rounded-full text-xl text-steel-200 glass hover:text-white"
            >
              ✕
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-steel-200 glass hover:text-white"
            >
              ←
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              aria-label="Next image"
              className="absolute right-4 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-steel-200 glass hover:text-white"
            >
              →
            </button>
            <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs tracking-[0.2em] text-steel-400">
              {active + 1} / {images.length}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
