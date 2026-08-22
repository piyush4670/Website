"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/animations/Reveal";
import { CountUp } from "@/components/animations/CountUp";
import { Gallery } from "@/components/ui/Gallery";
import { selectionsToAppearance } from "@/components/3d/appearance";
import { defaultSelections, formatINR } from "@/lib/pricing/engine";
import type { CarWithDetails } from "@/types";

const CarViewer = dynamic(
  () => import("@/components/3d/CarViewer").then((m) => m.CarViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center bg-carbon-900">
        <p className="animate-pulse text-xs uppercase tracking-[0.35em] text-steel-400">
          Preparing 3D experience…
        </p>
      </div>
    ),
  },
);

export function CarDetailExperience({ car }: { car: CarWithDetails }) {
  const appearance = useMemo(
    () => selectionsToAppearance(car.options, defaultSelections(car.options)),
    [car.options],
  );

  const specs = [
    { label: "0–100 km/h", value: car.accelSec, suffix: " s", decimals: 1 },
    { label: "Top speed", value: car.topSpeedKmh, suffix: " km/h" },
    { label: "Range (WLTP)", value: car.rangeKm, suffix: " km" },
    { label: "Power", value: car.powerHp, suffix: " HP" },
    { label: "Torque", value: car.torqueNm, suffix: " Nm" },
    { label: "Battery", value: car.batteryKwh, suffix: " kWh" },
    { label: "10–80% charge", value: car.chargeTimeMin, suffix: " min" },
    { label: "Seats", value: car.seats, suffix: "" },
  ];

  const dimensions = [
    { label: "Length", value: `${car.lengthMm} mm` },
    { label: "Width", value: `${car.widthMm} mm` },
    { label: "Height", value: `${car.heightMm} mm` },
    { label: "Wheelbase", value: `${car.wheelbaseMm} mm` },
    { label: "Drive", value: car.drive },
  ];

  return (
    <div className="bg-carbon-950">
      {/* Hero */}
      <section className="relative flex min-h-[92vh] flex-col justify-end overflow-hidden pt-16">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={car.heroImage}
            alt={`${car.name} — ${car.tagline}`}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-carbon-950 via-carbon-950/40 to-carbon-950/30" />
        </div>
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-eyebrow">{car.type}</p>
            <h1 className="text-display mt-3 text-5xl font-semibold text-steel-100 sm:text-7xl">
              {car.name}
            </h1>
            <p className="mt-3 max-w-lg text-lg text-steel-300">{car.tagline}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href={`/configure?car=${car.slug}`} size="lg">
                Configure — from {formatINR(car.basePrice)}
              </Button>
              <Button href="/test-drive" variant="secondary" size="lg">
                Book a test drive
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3D viewer */}
      <section aria-label={`${car.name} interactive 3D viewer`} className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <p className="text-eyebrow">Explore in 3D</p>
          <h2 className="text-display mt-3 text-3xl font-semibold text-steel-100 sm:text-4xl">
            Walk around it.
          </h2>
        </Reveal>
        <div className="mt-8 h-[60vh] min-h-[420px] overflow-hidden rounded-2xl border border-carbon-700">
          <CarViewer appearance={appearance} autoRotate />
        </div>
      </section>

      {/* Description + dimensions */}
      <section className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 sm:px-6 lg:grid-cols-2 lg:px-8">
        <Reveal>
          <p className="text-eyebrow">The story</p>
          <p className="mt-5 text-lg leading-relaxed text-steel-200">{car.description}</p>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="text-eyebrow">Dimensions</p>
          <dl className="mt-5 divide-y divide-carbon-800">
            {dimensions.map((d) => (
              <div key={d.label} className="flex items-center justify-between py-3.5">
                <dt className="text-sm text-steel-400">{d.label}</dt>
                <dd className="text-sm font-medium text-steel-100">{d.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {/* Performance */}
      <section aria-labelledby="specs-heading" className="border-y border-carbon-800 bg-carbon-900 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-eyebrow">Performance</p>
            <h2 id="specs-heading" className="text-display mt-3 text-3xl font-semibold text-steel-100 sm:text-4xl">
              Numbers that need no adjectives.
            </h2>
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
            {specs.map((spec, i) => (
              <Reveal key={spec.label} delay={i * 0.05}>
                <div className="border-l border-carbon-700 pl-4">
                  <p className="text-display text-3xl font-semibold text-steel-100 sm:text-4xl">
                    <CountUp value={spec.value} decimals={spec.decimals ?? 0} suffix={spec.suffix} />
                  </p>
                  <p className="mt-1.5 text-[11px] uppercase tracking-[0.2em] text-steel-400">
                    {spec.label}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      {car.images.length > 0 && (
        <section aria-labelledby="gallery-heading" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-eyebrow">Gallery</p>
            <h2 id="gallery-heading" className="text-display mt-3 text-3xl font-semibold text-steel-100 sm:text-4xl">
              From every angle.
            </h2>
          </Reveal>
          <div className="mt-8">
            <Gallery images={car.images} />
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-4 pb-24 text-center sm:px-6">
        <Reveal>
          <h2 className="text-display text-3xl font-semibold text-steel-100 sm:text-5xl">
            Make it yours.
          </h2>
          <p className="mt-4 text-steel-300">
            Starting at {formatINR(car.basePrice)} — before you choose the paint.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button href={`/configure?car=${car.slug}`} size="lg">
              Configure your {car.name}
            </Button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
