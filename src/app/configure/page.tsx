import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCarWithDetails, listCars } from "@/lib/database/repositories/cars";
import { getConfigurationById } from "@/lib/database/repositories/configurations";
import { getSession } from "@/lib/auth/session";
import { ensureSeeded } from "@/lib/database/seed";
import { CarConfigurator } from "@/components/configurator/CarConfigurator";

export const metadata: Metadata = {
  title: "Configurator",
  description:
    "Build your APEX in real-time 3D: choose paint, wheels, interior and technology packages with live pricing.",
};

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ car?: string; config?: string }>;
};

export default async function ConfigurePage({ searchParams }: Props) {
  ensureSeeded();
  const params = await searchParams;
  const cars = listCars();
  if (cars.length === 0) notFound();

  // Editing an existing saved configuration (must belong to the session user).
  let existingConfig = null;
  if (params.config) {
    const session = await getSession();
    const config = getConfigurationById(params.config);
    if (config && session && (config.userId === session.sub || session.role === "ADMIN")) {
      existingConfig = config;
    }
  }

  const slug = existingConfig?.carId ?? params.car ?? cars[0].slug;
  const initialCar = getCarWithDetails(slug) ?? getCarWithDetails(cars[0].slug);
  if (!initialCar) notFound();

  return (
    <Suspense>
      <CarConfigurator cars={cars} initialCar={initialCar} existingConfig={existingConfig} />
    </Suspense>
  );
}
