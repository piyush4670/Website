import type { Metadata } from "next";
import { listCars } from "@/lib/database/repositories/cars";
import { ensureSeeded } from "@/lib/database/seed";
import { CarCard } from "@/components/cards/CarCard";
import { Reveal } from "@/components/animations/Reveal";

export const metadata: Metadata = {
  title: "Models",
  description:
    "Explore the APEX electric line-up: the R1 performance coupe, the X SUV and the GT grand tourer. Compare specifications and configure yours.",
};

export const dynamic = "force-dynamic";

export default function ModelsPage() {
  ensureSeeded();
  const cars = listCars();

  return (
    <div className="min-h-screen bg-carbon-950 pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="text-eyebrow">The line-up</p>
          <h1 className="text-display mt-4 max-w-2xl text-4xl font-semibold text-steel-100 sm:text-6xl">
            Choose your APEX.
          </h1>
          <p className="mt-6 max-w-xl text-steel-300">
            Three silhouettes, one philosophy: instant torque, honest range,
            and design that earns every second glance.
          </p>
        </Reveal>
        <div className="mt-16 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {cars.map((car, index) => (
            <CarCard key={car.id} car={car} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
