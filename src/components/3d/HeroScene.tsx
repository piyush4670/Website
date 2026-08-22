"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CarModel } from "./CarModel";
import { LightingSetup } from "./LightingSetup";
import { DEFAULT_APPEARANCE } from "./appearance";
import { useIsTouchDevice, usePrefersReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Scroll-driven cinematic hero scene.
 *
 * `progressRef` (0..1, written by the page's scroll handler) drives a
 * choreographed camera path:
 *   0.00–0.25  distant approach, car slowly rotating
 *   0.25–0.50  camera sweeps around the flank
 *   0.50–0.75  close-up on the nose, headlights blaze
 *   0.75–1.00  rise to a three-quarter reveal
 */

interface HeroSceneProps {
  progressRef: React.MutableRefObject<number>;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Piecewise camera path over scroll progress. */
function cameraAt(p: number): { pos: THREE.Vector3; look: THREE.Vector3 } {
  const pos = new THREE.Vector3();
  const look = new THREE.Vector3(0, 0.5, 0);
  if (p < 0.25) {
    const t = p / 0.25;
    pos.set(lerp(11, 7.5, t), lerp(2.6, 1.7, t), lerp(9, 6.5, t));
  } else if (p < 0.5) {
    const t = (p - 0.25) / 0.25;
    const angle = lerp(0.72, 2.2, t);
    const radius = lerp(7.2, 5.6, t);
    pos.set(Math.cos(angle) * radius, lerp(1.7, 1.2, t), Math.sin(angle) * radius);
  } else if (p < 0.75) {
    const t = (p - 0.5) / 0.25;
    const angle = lerp(2.2, 3.3, t);
    const radius = lerp(5.6, 4.6, t);
    pos.set(Math.cos(angle) * radius, lerp(1.2, 0.9, t), Math.sin(angle) * radius);
    look.set(lerp(0, 1.2, t), 0.5, 0);
  } else {
    const t = (p - 0.75) / 0.25;
    const angle = lerp(3.3, 4.3, t);
    const radius = lerp(4.6, 5.8, t);
    pos.set(Math.cos(angle) * radius, lerp(0.9, 2.2, t), Math.sin(angle) * radius);
    look.set(lerp(1.2, 0, t), 0.5, 0);
  }
  return { pos, look };
}

function Rig({ progressRef }: HeroSceneProps) {
  const group = useRef<THREE.Group>(null);
  const smoothed = useRef(0);
  const reduced = usePrefersReducedMotion();

  useFrame(({ camera }, delta) => {
    const target = progressRef.current;
    smoothed.current = THREE.MathUtils.damp(smoothed.current, target, 3.2, delta);
    const p = reduced ? target : smoothed.current;

    const { pos, look } = cameraAt(p);
    camera.position.copy(pos);
    camera.lookAt(look);

    if (group.current && !reduced) {
      // Slow idle rotation early on, settles as the camera closes in.
      group.current.rotation.y = (1 - Math.min(p * 2, 1)) * Math.sin(performance.now() / 6000) * 0.25;
    }
  });

  const headlightsOn = true;
  return (
    <group ref={group}>
      <CarModel appearance={DEFAULT_APPEARANCE} headlightsOn={headlightsOn} />
    </group>
  );
}

export function HeroScene({ progressRef }: HeroSceneProps) {
  const isTouch = useIsTouchDevice();
  return (
    <Canvas
      shadows={!isTouch}
      dpr={isTouch ? [1, 1.5] : [1, 2]}
      camera={{ position: [11, 2.6, 9], fov: 36 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      <color attach="background" args={["#060709"]} />
      <fog attach="fog" args={["#060709", 16, 30]} />
      <Suspense fallback={null}>
        <Rig progressRef={progressRef} />
        <LightingSetup quality={isTouch ? "low" : "high"} />
      </Suspense>
    </Canvas>
  );
}
