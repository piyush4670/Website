"use client";

import { useEffect, useRef, useState } from "react";
import { useIsTouchDevice, usePrefersReducedMotion } from "@/hooks/useReducedMotion";

type CursorMode = "default" | "pointer" | "drag";

/**
 * Subtle custom cursor: small dot normally, expands over interactive
 * elements, shows "DRAG" over 3D canvases. Disabled on touch devices and
 * when the user prefers reduced motion.
 */
export function CustomCursor() {
  const isTouch = useIsTouchDevice();
  const reduced = usePrefersReducedMotion();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<CursorMode>("default");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isTouch || reduced) return;
    document.documentElement.classList.add("custom-cursor-active");

    const pos = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    let raf: number;

    const onMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest?.("[data-cursor]") as HTMLElement | null;
      const interactive = target?.closest?.("a, button, input, select, textarea, label");
      if (cursorEl?.dataset.cursor === "drag") setMode("drag");
      else if (cursorEl || interactive) setMode("pointer");
      else setMode("default");
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      ring.x += (pos.x - ring.x) * 0.18;
      ring.y += (pos.y - ring.y) * 0.18;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${ring.x}px, ${ring.y}px) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [isTouch, reduced]);

  if (isTouch || reduced) return null;

  return (
    <div aria-hidden className={visible ? "opacity-100" : "opacity-0"}>
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-[95] size-1.5 rounded-full bg-steel-100 transition-opacity"
      />
      <div
        ref={ringRef}
        className={`pointer-events-none fixed left-0 top-0 z-[95] flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-300 ${
          mode === "drag"
            ? "size-16 border-accent-500/60 bg-accent-500/10"
            : mode === "pointer"
              ? "size-10 border-steel-100/50"
              : "size-6 border-steel-100/30"
        }`}
      >
        {mode === "drag" && (
          <span className="text-[8px] font-semibold uppercase tracking-[0.2em] text-accent-400">
            Drag
          </span>
        )}
      </div>
    </div>
  );
}
