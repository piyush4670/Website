import type { CarOption, ConfigSelections } from "@/types";

/**
 * Maps configurator selections onto concrete visual parameters for the 3D
 * model. Works for both the procedural fallback car and a real GLB model
 * (see CarModel.tsx for the node-name conventions a GLB should follow).
 */

export interface CarAppearance {
  bodyColor: string;
  /** 0 = mirror gloss, 1 = fully matte */
  bodyRoughness: number;
  clearcoat: number;
  wheelStyle: "aero" | "turbine" | "vortex";
  caliperColor: string;
  interiorColor: string;
  spoiler: "none" | "lip" | "wing";
  roof: "body" | "glass" | "carbon";
  laserLights: boolean;
}

export const DEFAULT_APPEARANCE: CarAppearance = {
  bodyColor: "#0b0d10",
  bodyRoughness: 0.18,
  clearcoat: 1,
  wheelStyle: "aero",
  caliperColor: "#9aa0a8",
  interiorColor: "#16181c",
  spoiler: "none",
  roof: "body",
  laserLights: false,
};

const WHEEL_MAP: Record<string, CarAppearance["wheelStyle"]> = {
  "aero-19": "aero",
  "turbine-20": "turbine",
  "vortex-21": "vortex",
};

const SPOILER_MAP: Record<string, CarAppearance["spoiler"]> = {
  none: "none",
  "carbon-lip": "lip",
  "active-wing": "wing",
};

const ROOF_MAP: Record<string, CarAppearance["roof"]> = {
  "body-color": "body",
  "panoramic-glass": "glass",
  carbon: "carbon",
};

export function selectionsToAppearance(
  options: CarOption[],
  selections: ConfigSelections,
): CarAppearance {
  const appearance: CarAppearance = { ...DEFAULT_APPEARANCE };

  const find = (category: string, code: string | undefined) =>
    options.find((o) => o.category === category && o.code === code);

  const paint = find("paint", selections.paint);
  if (paint?.hex) appearance.bodyColor = paint.hex;

  switch (selections.finish) {
    case "matte":
      appearance.bodyRoughness = 0.62;
      appearance.clearcoat = 0.05;
      break;
    case "satin":
      appearance.bodyRoughness = 0.4;
      appearance.clearcoat = 0.35;
      break;
    default:
      appearance.bodyRoughness = 0.18;
      appearance.clearcoat = 1;
  }

  if (selections.wheels && WHEEL_MAP[selections.wheels]) {
    appearance.wheelStyle = WHEEL_MAP[selections.wheels];
  }

  const calipers = find("calipers", selections.calipers);
  if (calipers?.hex) appearance.caliperColor = calipers.hex;

  const interior = find("interior", selections.interior);
  if (interior?.hex) appearance.interiorColor = interior.hex;

  if (selections.spoiler && SPOILER_MAP[selections.spoiler]) {
    appearance.spoiler = SPOILER_MAP[selections.spoiler];
  }
  if (selections.roof && ROOF_MAP[selections.roof]) {
    appearance.roof = ROOF_MAP[selections.roof];
  }
  appearance.laserLights = selections.lighting === "laser";

  return appearance;
}

/** Camera presets shared by the viewer + configurator. */
export type CameraPreset = "beauty" | "front" | "side" | "rear" | "top" | "interior" | "wheels";

export const CAMERA_PRESETS: Record<CameraPreset, { position: [number, number, number]; target: [number, number, number] }> = {
  beauty: { position: [4.6, 1.6, 5.2], target: [0, 0.5, 0] },
  front: { position: [0.4, 1.0, 6.4], target: [0, 0.55, 0] },
  side: { position: [6.6, 1.1, 0.4], target: [0, 0.55, 0] },
  rear: { position: [-4.8, 1.5, -4.6], target: [0, 0.55, 0] },
  top: { position: [1.6, 6.4, 1.8], target: [0, 0, 0] },
  interior: { position: [1.05, 1.06, 0.62], target: [-1.4, 0.7, 0] },
  wheels: { position: [2.6, 0.62, 2.75], target: [1.45, 0.34, 0.85] },
};
