"use client";

import { ContactShadows, Environment } from "@react-three/drei";

/**
 * Studio lighting rig: key/rim/fill lights, procedural environment for
 * reflections, and a soft contact shadow. `quality` lets mobile devices
 * skip the expensive bits.
 */
export function LightingSetup({ quality = "high" }: { quality?: "high" | "low" }) {
  return (
    <>
      <ambientLight intensity={0.25} />
      {/* Key light */}
      <directionalLight
        position={[6, 8, 4]}
        intensity={2.2}
        color="#ffffff"
        castShadow={quality === "high"}
        shadow-mapSize={[1024, 1024]}
      />
      {/* Cool rim light */}
      <directionalLight position={[-6, 4, -6]} intensity={1.1} color="#7dd3fc" />
      {/* Warm fill */}
      <directionalLight position={[-3, 2, 5]} intensity={0.5} color="#fde68a" />
      {/* Under-glow accent */}
      <pointLight position={[0, 0.2, 0]} intensity={0.6} color="#22d3ee" distance={6} />

      <Environment preset="city" resolution={quality === "high" ? 256 : 64} />

      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.75}
        blur={2.4}
        far={4}
        scale={14}
        resolution={quality === "high" ? 512 : 256}
        frames={1}
      />

      {/* Reflective floor disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]}>
        <circleGeometry args={[9, 48]} />
        <meshStandardMaterial color="#0a0c0f" metalness={0.6} roughness={0.4} />
      </mesh>
    </>
  );
}
