import type { Metadata } from "next";
import { listCars } from "@/lib/database/repositories/cars";
import { ensureSeeded } from "@/lib/database/seed";
import { HomeExperience } from "@/components/hero/HomeExperience";

export const metadata: Metadata = {
  title: "APEX Motors — The Future Has Arrived",
  description:
    "Cinematic 3D showcase of the APEX electric line-up. Explore the R1 coupe, X SUV and GT grand tourer — then configure yours in real time.",
};

export const dynamic = "force-dynamic";

export default function HomePage() {
  ensureSeeded();
  const cars = listCars();
  return <HomeExperience cars={cars} />;
}
