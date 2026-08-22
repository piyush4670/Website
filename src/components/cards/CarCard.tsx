"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Car } from "@/types";
import { formatINRCompact } from "@/lib/pricing/engine";

export function CarCard({ car, index = 0 }: { car: Car; index?: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        href={`/models/${car.slug}`}
        data-cursor="pointer"
        className="group block overflow-hidden rounded-2xl border border-carbon-700 bg-carbon-850 transition-all duration-500 hover:-translate-y-1 hover:border-accent-600/50 hover:shadow-glow"
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={car.heroImage}
            alt={`${car.name} — ${car.tagline}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-carbon-950 via-transparent to-transparent" />
          <p className="absolute bottom-4 left-5 text-eyebrow">{car.type}</p>
        </div>
        <div className="p-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-display text-2xl font-semibold text-steel-100">
              {car.name}
            </h2>
            <p className="whitespace-nowrap text-sm text-accent-400">
              From {formatINRCompact(car.basePrice)}
            </p>
          </div>
          <p className="mt-1 text-sm text-steel-400">{car.tagline}</p>
          <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-carbon-700 pt-5">
            <div>
              <dt className="text-[10px] uppercase tracking-[0.2em] text-steel-400">0–100 km/h</dt>
              <dd className="mt-1 text-lg font-semibold text-steel-100">{car.accelSec}s</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.2em] text-steel-400">Range</dt>
              <dd className="mt-1 text-lg font-semibold text-steel-100">{car.rangeKm} km</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.2em] text-steel-400">Power</dt>
              <dd className="mt-1 text-lg font-semibold text-steel-100">{car.powerHp} HP</dd>
            </div>
          </dl>
        </div>
      </Link>
    </motion.article>
  );
}
