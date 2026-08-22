"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { CarAppearance } from "./appearance";

/**
 * Procedural sports-car fallback, built entirely from primitives so the site
 * ships with a working 3D experience even before a real GLB is provided.
 * Drop a model at /public/models/car.glb and CarModel switches to it
 * automatically.
 */

interface ProceduralCarProps {
  appearance: CarAppearance;
  headlightsOn: boolean;
}

/** Side-profile silhouette of a coupe, extruded across the car's width. */
function useBodyGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    // x = length (m, +x is the nose), y = height
    s.moveTo(-2.28, 0.28);
    s.lineTo(-2.32, 0.55); // tail
    s.lineTo(-2.1, 0.72); // rear deck kick
    s.lineTo(-1.55, 0.78); // trunk
    s.bezierCurveTo(-1.05, 1.18, -0.55, 1.28, -0.18, 1.28); // rear glass -> roof
    s.bezierCurveTo(0.42, 1.28, 0.72, 1.18, 1.12, 0.82); // windshield
    s.lineTo(1.85, 0.7); // cowl -> hood
    s.bezierCurveTo(2.2, 0.62, 2.38, 0.56, 2.42, 0.5); // nose top
    s.lineTo(2.42, 0.3); // nose face
    s.lineTo(2.2, 0.18);
    s.lineTo(-2.15, 0.18); // rocker
    s.closePath();

    const geometry = new THREE.ExtrudeGeometry(s, {
      depth: 1.5,
      bevelEnabled: true,
      bevelThickness: 0.22,
      bevelSize: 0.18,
      bevelSegments: 5,
      curveSegments: 24,
    });
    geometry.translate(0, 0, -0.75);
    geometry.computeVertexNormals();
    return geometry;
  }, []);
}

/** Canopy glass — a squashed sphere section over the cabin. */
function useCanopyGeometry() {
  return useMemo(() => {
    const geometry = new THREE.SphereGeometry(
      1.05,
      32,
      16,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2.2,
    );
    geometry.scale(1.15, 0.62, 0.78);
    return geometry;
  }, []);
}

function Wheel({
  position,
  style,
  caliperColor,
  steer = 0,
}: {
  position: [number, number, number];
  style: CarAppearance["wheelStyle"];
  caliperColor: string;
  steer?: number;
}) {
  const spokes = style === "aero" ? 5 : style === "turbine" ? 7 : 9;
  const rimColor = style === "vortex" ? "#15171a" : style === "turbine" ? "#787f88" : "#a9aeb5";
  const radius = style === "vortex" ? 0.37 : style === "turbine" ? 0.36 : 0.345;

  return (
    <group position={position} rotation={[0, steer, 0]}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        {/* Tyre */}
        <mesh castShadow>
          <cylinderGeometry args={[radius + 0.065, radius + 0.065, 0.3, 40]} />
          <meshStandardMaterial color="#0a0a0c" roughness={0.92} />
        </mesh>
        {/* Rim barrel */}
        <mesh>
          <cylinderGeometry args={[radius, radius, 0.31, 32]} />
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.25} />
        </mesh>
        {/* Spokes */}
        {Array.from({ length: spokes }).map((_, i) => (
          <mesh key={i} rotation={[0, (i / spokes) * Math.PI * 2, 0]}>
            <boxGeometry args={[0.055, 0.34, radius * 1.9]} />
            <meshStandardMaterial color={rimColor} metalness={0.85} roughness={0.3} />
          </mesh>
        ))}
        {/* Hub */}
        <mesh>
          <cylinderGeometry args={[0.075, 0.075, 0.345, 20]} />
          <meshStandardMaterial color="#22d3ee" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
      {/* Brake caliper */}
      <mesh position={[0.16, 0.1, position[2] > 0 ? -0.06 : 0.06]}>
        <boxGeometry args={[0.16, 0.22, 0.1]} />
        <meshStandardMaterial color={caliperColor} metalness={0.4} roughness={0.35} />
      </mesh>
    </group>
  );
}

export function ProceduralCar({ appearance, headlightsOn }: ProceduralCarProps) {
  const bodyGeometry = useBodyGeometry();
  const canopyGeometry = useCanopyGeometry();

  const bodyMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: appearance.bodyColor,
        metalness: 0.75,
        roughness: appearance.bodyRoughness,
        clearcoat: appearance.clearcoat,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.4,
      }),
    [appearance.bodyColor, appearance.bodyRoughness, appearance.clearcoat],
  );

  const headlightIntensity = headlightsOn ? (appearance.laserLights ? 9 : 5) : 0.25;
  const headlightColor = appearance.laserLights ? "#bfe9ff" : "#e8f4ff";

  return (
    <group name="apex-procedural-car">
      {/* Body shell */}
      <mesh geometry={bodyGeometry} material={bodyMaterial} castShadow receiveShadow />

      {/* Cabin interior — visible through the canopy glass */}
      <group position={[0.12, 0.72, 0]}>
        {[-0.36, 0.36].map((z) => (
          <group key={z} position={[0, 0, z]}>
            <mesh position={[-0.15, 0.28, 0]} rotation={[0, 0, -0.22]}>
              <boxGeometry args={[0.16, 0.62, 0.5]} />
              <meshStandardMaterial color={appearance.interiorColor} roughness={0.8} />
            </mesh>
            <mesh position={[0.12, 0.1, 0]}>
              <boxGeometry args={[0.52, 0.18, 0.5]} />
              <meshStandardMaterial color={appearance.interiorColor} roughness={0.8} />
            </mesh>
          </group>
        ))}
        {/* Dashboard */}
        <mesh position={[0.78, 0.32, 0]}>
          <boxGeometry args={[0.3, 0.16, 1.28]} />
          <meshStandardMaterial color="#0c0e11" roughness={0.6} />
        </mesh>
        <mesh position={[0.68, 0.44, 0]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.02, 0.14, 0.72]} />
          <meshStandardMaterial
            color="#0b2830"
            emissive="#22d3ee"
            emissiveIntensity={headlightsOn ? 1.6 : 0.7}
          />
        </mesh>
        {/* Steering wheel */}
        <mesh position={[0.52, 0.42, 0.36]} rotation={[0, 0, Math.PI / 2.6]}>
          <torusGeometry args={[0.14, 0.02, 10, 24]} />
          <meshStandardMaterial color="#1a1d21" roughness={0.5} />
        </mesh>
      </group>

      {/* Canopy glass */}
      <mesh geometry={canopyGeometry} position={[0.14, 0.66, 0]}>
        <meshPhysicalMaterial
          color={appearance.roof === "glass" ? "#8fb6c9" : "#151a1f"}
          metalness={0}
          roughness={0.05}
          transmission={appearance.roof === "glass" ? 0.9 : 0.55}
          transparent
          opacity={appearance.roof === "glass" ? 0.5 : 0.72}
          envMapIntensity={2}
        />
      </mesh>

      {/* Carbon roof strip */}
      {appearance.roof === "carbon" && (
        <mesh position={[0.12, 1.31, 0]} rotation={[0, 0, -0.02]}>
          <boxGeometry args={[1.15, 0.035, 1.05]} />
          <meshStandardMaterial color="#0c0d0f" roughness={0.35} metalness={0.5} />
        </mesh>
      )}

      {/* Wheels */}
      <Wheel position={[1.45, 0.4, 0.86]} style={appearance.wheelStyle} caliperColor={appearance.caliperColor} />
      <Wheel position={[1.45, 0.4, -0.86]} style={appearance.wheelStyle} caliperColor={appearance.caliperColor} />
      <Wheel position={[-1.45, 0.4, 0.86]} style={appearance.wheelStyle} caliperColor={appearance.caliperColor} />
      <Wheel position={[-1.45, 0.4, -0.86]} style={appearance.wheelStyle} caliperColor={appearance.caliperColor} />

      {/* Headlights */}
      {[0.52, -0.52].map((z) => (
        <group key={`hl-${z}`} position={[2.52, 0.48, z]}>
          <mesh rotation={[0, 0, -0.12]}>
            <boxGeometry args={[0.06, 0.07, 0.42]} />
            <meshStandardMaterial
              color={headlightColor}
              emissive={headlightColor}
              emissiveIntensity={headlightIntensity}
              toneMapped={false}
            />
          </mesh>
          {headlightsOn && (
            <spotLight
              position={[0.1, 0, 0]}
              target-position={[8, -0.6, z * 2]}
              angle={0.5}
              penumbra={0.7}
              intensity={appearance.laserLights ? 26 : 14}
              distance={16}
              color={headlightColor}
            />
          )}
        </group>
      ))}

      {/* Tail light bar */}
      <mesh position={[-2.46, 0.62, 0]}>
        <boxGeometry args={[0.05, 0.05, 1.5]} />
        <meshStandardMaterial
          color="#ff2233"
          emissive="#ff1a2e"
          emissiveIntensity={headlightsOn ? 3.4 : 1.1}
          toneMapped={false}
        />
      </mesh>

      {/* Spoilers */}
      {appearance.spoiler === "lip" && (
        <mesh position={[-2.18, 0.86, 0]} rotation={[0, 0, 0.12]}>
          <boxGeometry args={[0.34, 0.03, 1.5]} />
          <meshStandardMaterial color="#0c0d0f" roughness={0.35} metalness={0.6} />
        </mesh>
      )}
      {appearance.spoiler === "wing" && (
        <group position={[-2.05, 1.0, 0]}>
          {[-0.55, 0.55].map((z) => (
            <mesh key={z} position={[0, -0.12, z]}>
              <boxGeometry args={[0.06, 0.26, 0.05]} />
              <meshStandardMaterial color="#0c0d0f" roughness={0.4} />
            </mesh>
          ))}
          <mesh rotation={[0, 0, 0.18]}>
            <boxGeometry args={[0.4, 0.035, 1.7]} />
            <meshStandardMaterial color="#0c0d0f" roughness={0.3} metalness={0.7} />
          </mesh>
        </group>
      )}

      {/* Front splitter / aero hint */}
      <mesh position={[2.3, 0.14, 0]}>
        <boxGeometry args={[0.5, 0.08, 1.7]} />
        <meshStandardMaterial color="#0a0b0d" roughness={0.55} />
      </mesh>
      <mesh position={[-2.25, 0.14, 0]}>
        <boxGeometry args={[0.4, 0.08, 1.7]} />
        <meshStandardMaterial color="#0a0b0d" roughness={0.55} />
      </mesh>
    </group>
  );
}
