# 3D Models

Place your car model here as `car.glb`.

- The app automatically detects `/models/car.glb` and swaps the built-in
  procedural car for your model (see `src/components/3d/CarModel.tsx`).
- For configurator support, name meshes/materials with keywords:
  - `body` / `paint` -> painted with the selected body colour
  - `caliper`        -> brake caliper colour
  - `interior` / `seat` -> interior colour
  - `glass`          -> ignored by recolouring
- Prefer Draco or Meshopt-compressed GLB under ~6 MB for good mobile loads:
  `npx gltf-transform optimize input.glb car.glb --compress draco`
