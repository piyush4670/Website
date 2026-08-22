"use client";

import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { CarModel } from "./CarModel";
import { LightingSetup } from "./LightingSetup";
import { CameraController } from "./CameraController";
import { CAMERA_PRESETS, type CameraPreset, type CarAppearance, DEFAULT_APPEARANCE } from "./appearance";
import { useIsTouchDevice, usePrefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface CarViewerProps {
  appearance?: CarAppearance;
  className?: string;
  /** Show camera preset + headlight controls. */
  showControls?: boolean;
  autoRotate?: boolean;
  initialPreset?: CameraPreset;
  modelUrl?: string;
}

const PRESET_LABELS: Partial<Record<CameraPreset, string>> = {
  beauty: "Studio",
  front: "Front",
  side: "Side",
  rear: "Rear",
  wheels: "Wheels",
  interior: "Interior",
};

/**
 * The main interactive 3D viewer. Renders the car with orbit controls,
 * camera presets, and a headlight toggle. Quality automatically drops on
 * touch devices to protect mobile performance.
 */
export function CarViewer({
  appearance = DEFAULT_APPEARANCE,
  className,
  showControls = true,
  autoRotate = false,
  initialPreset = "beauty",
  modelUrl,
}: CarViewerProps) {
  const [preset, setPreset] = useState<CameraPreset>(initialPreset);
  const [headlights, setHeadlights] = useState(true);
  const isTouch = useIsTouchDevice();
  const reduced = usePrefersReducedMotion();
  const quality = isTouch ? "low" : "high";

  return (
    <div className={cn("relative h-full w-full", className)} data-cursor="drag">
      <Canvas
        shadows={quality === "high"}
        dpr={isTouch ? [1, 1.5] : [1, 2]}
        camera={{ position: CAMERA_PRESETS[initialPreset].position, fov: 40 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        aria-label="Interactive 3D car viewer. Drag to rotate, scroll to zoom."
        role="img"
      >
        <color attach="background" args={["#060709"]} />
        <fog attach="fog" args={["#060709", 14, 26]} />
        <Suspense fallback={null}>
          <CarModel appearance={appearance} headlightsOn={headlights} modelUrl={modelUrl} />
          <LightingSetup quality={quality} />
        </Suspense>
        <CameraController preset={preset} autoRotate={autoRotate && !reduced} />
      </Canvas>

      {showControls && (
        <>
          {/* Camera presets */}
          <div className="absolute bottom-4 left-1/2 flex max-w-full -translate-x-1/2 gap-1 overflow-x-auto rounded-full p-1 glass">
            {(Object.keys(PRESET_LABELS) as CameraPreset[]).map((key) => (
              <button
                key={key}
                onClick={() => setPreset(key)}
                data-cursor="pointer"
                className={cn(
                  "whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors",
                  preset === key
                    ? "bg-steel-100 text-carbon-950"
                    : "text-steel-300 hover:text-steel-100",
                )}
              >
                {PRESET_LABELS[key]}
              </button>
            ))}
          </div>

          {/* Headlight toggle */}
          <button
            onClick={() => setHeadlights((v) => !v)}
            data-cursor="pointer"
            aria-pressed={headlights}
            className={cn(
              "absolute right-4 top-4 rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors glass",
              headlights ? "text-accent-400" : "text-steel-400",
            )}
          >
            {headlights ? "● Lights On" : "○ Lights Off"}
          </button>

          {/* Hint */}
          <p className="pointer-events-none absolute left-4 top-4 text-[11px] uppercase tracking-[0.2em] text-steel-400">
            Drag to rotate · Scroll to zoom
          </p>
        </>
      )}
    </div>
  );
}
