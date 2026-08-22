"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { ProceduralCar } from "./ProceduralCar";
import type { CarAppearance } from "./appearance";

/**
 * CarModel — renders a real GLB when one exists at /models/car.glb (or a
 * per-car override), otherwise falls back to the procedural car.
 *
 * GLB conventions for full configurator support (all optional):
 *   - Materials/meshes named with "body"/"paint"  -> painted in bodyColor
 *   - named with "caliper"                        -> caliper color
 *   - named with "interior"/"seat"                -> interior color
 *   - named with "glass"                          -> left untouched
 * Anything unnamed still renders — you just lose per-part recolouring.
 */

export const DEFAULT_MODEL_URL = "/models/car.glb";

interface CarModelProps {
  appearance: CarAppearance;
  headlightsOn: boolean;
  modelUrl?: string;
}

function GlbCar({ url, appearance }: { url: string; appearance: CarAppearance }) {
  const { scene } = useGLTF(url);

  // Clone + normalise scale/position so arbitrary models sit on the ground.
  const cloned = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const scale = size.length() > 0 ? 5 / Math.max(size.x, size.z) : 1;
    clone.scale.setScalar(scale);
    const scaledBox = new THREE.Box3().setFromObject(clone);
    clone.position.y -= scaledBox.min.y;
    const center = scaledBox.getCenter(new THREE.Vector3());
    clone.position.x -= center.x;
    clone.position.z -= center.z;
    return clone;
  }, [scene]);

  useEffect(() => {
    cloned.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;
      const name = `${child.name} ${(child.material as THREE.Material)?.name ?? ""}`.toLowerCase();
      const material = child.material as THREE.MeshStandardMaterial;
      if (!material || Array.isArray(child.material)) return;
      if (/body|paint|carrosserie/.test(name) && !/glass/.test(name)) {
        material.color = new THREE.Color(appearance.bodyColor);
        material.roughness = appearance.bodyRoughness;
        if ("clearcoat" in material) {
          (material as unknown as THREE.MeshPhysicalMaterial).clearcoat = appearance.clearcoat;
        }
      } else if (/caliper/.test(name)) {
        material.color = new THREE.Color(appearance.caliperColor);
      } else if (/interior|seat/.test(name)) {
        material.color = new THREE.Color(appearance.interiorColor);
      }
    });
  }, [cloned, appearance]);

  return <primitive object={cloned} />;
}

/** Checks (once per URL) whether a GLB actually exists before mounting the loader. */
function useModelAvailable(url: string): boolean | null {
  const [available, setAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch(url, { method: "HEAD" })
      .then((res) => {
        const type = res.headers.get("content-type") ?? "";
        if (!cancelled) setAvailable(res.ok && !type.includes("text/html"));
      })
      .catch(() => {
        if (!cancelled) setAvailable(false);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);
  return available;
}

export function CarModel({ appearance, headlightsOn, modelUrl = DEFAULT_MODEL_URL }: CarModelProps) {
  const available = useModelAvailable(modelUrl);

  if (available) {
    return (
      <Suspense fallback={<ProceduralCar appearance={appearance} headlightsOn={headlightsOn} />}>
        <GlbCar url={modelUrl} appearance={appearance} />
      </Suspense>
    );
  }
  return <ProceduralCar appearance={appearance} headlightsOn={headlightsOn} />;
}
