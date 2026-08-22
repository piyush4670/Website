import type { Metadata } from "next";
import { listCars } from "@/lib/database/repositories/cars";
import { ensureSeeded } from "@/lib/database/seed";
import { PerformanceExperience } from "@/components/performance/PerformanceExperience";

export const metadata: Metadata = {
  title: "Performance",
  description:
    "Compare APEX performance figures: horsepower, torque, 0–100 km/h, top speed, range and charging across the line-up.",
};

export const dynamic = "force-dynamic";

export default function PerformancePage() {
  ensureSeeded();
  const cars = listCars();
  return <PerformanceExperience cars={cars} />;
}
