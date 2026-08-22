"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Reveal } from "@/components/animations/Reveal";
import { CountUp } from "@/components/animations/CountUp";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { Car } from "@/types";

/** Animated horizontal meter bar. */
function Meter({ label, value, max, suffix, delay = 0 }: { label: string; value: number; max: number; suffix: string; delay?: number }) {
  const reduced = useReducedMotion();
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="text-xs uppercase tracking-[0.22em] text-steel-400">{label}</p>
        <p className="text-display text-xl font-semibold text-steel-100">
          <CountUp value={value} decimals={Number.isInteger(value) ? 0 : 1} suffix={suffix} />
        </p>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-carbon-700">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-accent-600 to-accent-400"
          initial={reduced ? { width: `${pct}%` } : { width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 1.4, delay, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}

export function PerformanceExperience({ cars }: { cars: Car[] }) {
  const [activeId, setActiveId] = useState(cars[0]?.id);
  const car = cars.find((c) => c.id === activeId) ?? cars[0];
  if (!car) return null;

  return (
    <div className="min-h-screen bg-carbon-950 pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="text-eyebrow">Performance</p>
          <h1 className="text-display mt-4 max-w-2xl text-4xl font-semibold text-steel-100 sm:text-6xl">
            Physics, negotiated.
          </h1>
        </Reveal>

        {/* Car selector */}
        <div className="mt-12 flex gap-2 overflow-x-auto rounded-full border border-carbon-700 bg-carbon-900 p-1.5 sm:inline-flex" role="tablist" aria-label="Choose model">
          {cars.map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={c.id === car.id}
              onClick={() => setActiveId(c.id)}
              data-cursor="pointer"
              className={cn(
                "whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] transition-colors",
                c.id === car.id ? "bg-steel-100 text-carbon-950" : "text-steel-300 hover:text-steel-100",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-5">
          {/* Big acceleration number */}
          <div className="lg:col-span-2">
            <motion.div
              key={car.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl border border-carbon-700 bg-carbon-900 p-8"
            >
              <p className="text-xs uppercase tracking-[0.25em] text-steel-400">0 → 100 km/h</p>
              <p className="text-display mt-4 text-7xl font-semibold text-steel-100 sm:text-8xl">
                <CountUp key={car.id} value={car.accelSec} decimals={1} />
                <span className="text-3xl text-accent-400"> sec</span>
              </p>
              <div className="hairline my-8" />
              <dl className="grid grid-cols-2 gap-6">
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.2em] text-steel-400">Drive</dt>
                  <dd className="mt-1 text-sm font-medium text-steel-100">{car.drive}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.2em] text-steel-400">Body</dt>
                  <dd className="mt-1 text-sm font-medium text-steel-100">{car.type}</dd>
                </div>
              </dl>
              <div className="mt-8">
                <Button href={`/models/${car.slug}`} variant="secondary" size="sm">
                  Explore {car.name}
                </Button>
              </div>
            </motion.div>
          </div>

          {/* Meters */}
          <div className="space-y-7 rounded-2xl border border-carbon-700 bg-carbon-900 p-8 lg:col-span-3">
            <Meter label="Power" value={car.powerHp} max={600} suffix=" HP" />
            <Meter label="Torque" value={car.torqueNm} max={900} suffix=" Nm" delay={0.08} />
            <Meter label="Top speed" value={car.topSpeedKmh} max={320} suffix=" km/h" delay={0.16} />
            <Meter label="Range (WLTP)" value={car.rangeKm} max={700} suffix=" km" delay={0.24} />
            <Meter label="Battery capacity" value={car.batteryKwh} max={120} suffix=" kWh" delay={0.32} />
            <Meter label="10–80% charge" value={car.chargeTimeMin} max={40} suffix=" min" delay={0.4} />
          </div>
        </div>

        {/* Comparison table */}
        <section aria-labelledby="compare-heading" className="mt-20">
          <Reveal>
            <h2 id="compare-heading" className="text-display text-2xl font-semibold text-steel-100">
              Side by side
            </h2>
          </Reveal>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-carbon-700">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-carbon-900 text-[11px] uppercase tracking-[0.18em] text-steel-400">
                <tr>
                  <th scope="col" className="px-5 py-4">Metric</th>
                  {cars.map((c) => (
                    <th key={c.id} scope="col" className="px-5 py-4 text-steel-100">{c.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-carbon-800 bg-carbon-850">
                {[
                  { label: "0–100 km/h", get: (c: Car) => `${c.accelSec} s` },
                  { label: "Top speed", get: (c: Car) => `${c.topSpeedKmh} km/h` },
                  { label: "Power", get: (c: Car) => `${c.powerHp} HP` },
                  { label: "Torque", get: (c: Car) => `${c.torqueNm} Nm` },
                  { label: "Range", get: (c: Car) => `${c.rangeKm} km` },
                  { label: "Battery", get: (c: Car) => `${c.batteryKwh} kWh` },
                  { label: "10–80% charge", get: (c: Car) => `${c.chargeTimeMin} min` },
                ].map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="px-5 py-3.5 font-medium text-steel-400">{row.label}</th>
                    {cars.map((c) => (
                      <td key={c.id} className="px-5 py-3.5 text-steel-100">{row.get(c)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
