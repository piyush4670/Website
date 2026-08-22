"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/animations/Reveal";
import { CountUp } from "@/components/animations/CountUp";
import { LoadingScreen } from "@/components/3d/LoadingScreen";
import type { Car } from "@/types";
import { formatINRCompact } from "@/lib/pricing/engine";

// Heavy 3D bundle only loads on the client, after hydration.
const HeroScene = dynamic(
  () => import("@/components/3d/HeroScene").then((m) => m.HeroScene),
  { ssr: false },
);

interface HomeExperienceProps {
  cars: Car[];
}

/**
 * Scroll-driven cinematic homepage.
 * The 3D scene is pinned for the first ~4 viewport-heights while scroll
 * progress drives the camera path; narrative captions fade through phases.
 */
export function HomeExperience({ cars }: HomeExperienceProps) {
  const progressRef = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const track = trackRef.current;
        if (!track) return;
        const rect = track.getBoundingClientRect();
        const total = rect.height - window.innerHeight;
        const progress = Math.min(Math.max(-rect.top / Math.max(total, 1), 0), 1);
        progressRef.current = progress;
        setPhase(progress < 0.18 ? 0 : progress < 0.45 ? 1 : progress < 0.72 ? 2 : 3);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const captions = [
    null,
    {
      eyebrow: "Performance",
      title: "520 HP. Zero emissions.",
      body: "Dual permanent-magnet motors deliver 780 Nm the instant you ask.",
    },
    {
      eyebrow: "Design",
      title: "Shaped by the wind.",
      body: "A drag coefficient of 0.21 — every line earns its place.",
    },
    {
      eyebrow: "Intelligence",
      title: "It sees the road ahead.",
      body: "Laser lighting, 34 sensors and an AI copilot watching every metre.",
    },
  ];

  return (
    <>
      <LoadingScreen />

      {/* Scroll track: 4 viewport heights of pinned 3D scene */}
      <div ref={trackRef} className="relative h-[400vh]">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <div className="absolute inset-0">
            <HeroScene progressRef={progressRef} />
          </div>

          {/* Vignette */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(6,7,9,0.85)_100%)]" />

          {/* Phase 0 — hero copy */}
          <motion.div
            animate={{ opacity: phase === 0 ? 1 : 0, y: phase === 0 ? 0 : -24 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
          >
            <motion.p
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="text-eyebrow"
            >
              APEX R1 · Electric Performance
            </motion.p>
            <motion.h1
              initial={reduced ? false : { opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="text-display mt-6 text-5xl font-semibold leading-[0.95] text-steel-100 sm:text-7xl lg:text-8xl"
            >
              THE FUTURE
              <br />
              HAS ARRIVED.
            </motion.h1>
            <motion.p
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75, duration: 0.9 }}
              className="mt-6 max-w-md text-sm text-steel-300 sm:text-base"
            >
              Engineered for performance. Designed for tomorrow.
            </motion.p>
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.95, duration: 0.9 }}
              className="pointer-events-auto mt-10 flex flex-col gap-3 sm:flex-row"
            >
              <Button href="/models/apex-r1" size="lg">
                Explore the Car
              </Button>
              <Button href="/configure" variant="secondary" size="lg">
                Configure Yours
              </Button>
            </motion.div>
            <motion.div
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ repeat: Infinity, duration: 2.4 }}
              className="absolute bottom-8 text-[10px] uppercase tracking-[0.4em] text-steel-400"
            >
              Scroll to begin
            </motion.div>
          </motion.div>

          {/* Phases 1–3 — narrative captions */}
          {captions.map((caption, index) =>
            caption ? (
              <motion.div
                key={index}
                animate={{
                  opacity: phase === index ? 1 : 0,
                  y: phase === index ? 0 : 28,
                }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className={`pointer-events-none absolute bottom-[14vh] px-6 sm:px-12 ${
                  index === 2 ? "right-0 text-right" : "left-0"
                } max-w-lg`}
              >
                <p className="text-eyebrow">{caption.eyebrow}</p>
                <h2 className="text-display mt-3 text-3xl font-semibold text-steel-100 sm:text-5xl">
                  {caption.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-steel-300 sm:text-base">
                  {caption.body}
                </p>
              </motion.div>
            ) : null,
          )}
        </div>
      </div>

      {/* Performance stats */}
      <section aria-labelledby="performance-heading" className="relative bg-carbon-950 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-eyebrow">By the numbers</p>
            <h2 id="performance-heading" className="text-display mt-4 max-w-xl text-4xl font-semibold text-steel-100 sm:text-5xl">
              Violent acceleration. Serene range.
            </h2>
          </Reveal>
          <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
            {[
              { value: 3.2, decimals: 1, suffix: " sec", label: "0–100 km/h" },
              { value: 620, suffix: " km", label: "Range (WLTP)" },
              { value: 520, suffix: " HP", label: "Peak power" },
              { value: 22, suffix: " min", label: "10–80% charge" },
            ].map((stat, i) => (
              <Reveal key={stat.label} delay={i * 0.08}>
                <div className="border-l border-carbon-700 pl-5">
                  <p className="text-display text-4xl font-semibold text-steel-100 sm:text-6xl">
                    <CountUp value={stat.value} decimals={stat.decimals ?? 0} suffix={stat.suffix} />
                  </p>
                  <p className="mt-2 text-xs uppercase tracking-[0.25em] text-steel-400">
                    {stat.label}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Model line-up preview */}
      <section aria-labelledby="lineup-heading" className="bg-carbon-900 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <p className="text-eyebrow">The line-up</p>
              <h2 id="lineup-heading" className="text-display mt-4 text-4xl font-semibold text-steel-100 sm:text-5xl">
                Three ways forward.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <Button href="/models" variant="secondary">
                View all models
              </Button>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {cars.map((car, i) => (
              <Reveal key={car.id} delay={i * 0.1}>
                <Link
                  href={`/models/${car.slug}`}
                  data-cursor="pointer"
                  className="group block overflow-hidden rounded-2xl border border-carbon-700 bg-carbon-850 transition-all duration-500 hover:border-accent-600/50 hover:shadow-glow"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={car.heroImage}
                      alt={`${car.name} — ${car.tagline}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-carbon-950/80 to-transparent" />
                  </div>
                  <div className="p-6">
                    <div className="flex items-baseline justify-between">
                      <h3 className="text-display text-xl font-semibold text-steel-100">
                        {car.name}
                      </h3>
                      <p className="text-sm text-accent-400">
                        {formatINRCompact(car.basePrice)}
                      </p>
                    </div>
                    <p className="mt-1 text-sm text-steel-400">{car.tagline}</p>
                    <div className="mt-4 flex gap-6 text-xs text-steel-300">
                      <span>{car.accelSec}s 0–100</span>
                      <span>{car.rangeKm} km</span>
                      <span>{car.powerHp} HP</span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Technology teaser */}
      <section aria-labelledby="tech-heading" className="bg-carbon-950 py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal from="right">
            <p className="text-eyebrow">Technology</p>
            <h2 id="tech-heading" className="text-display mt-4 text-4xl font-semibold text-steel-100 sm:text-5xl">
              An 800-volt nervous system.
            </h2>
            <p className="mt-6 max-w-lg leading-relaxed text-steel-300">
              The APEX platform pairs a carbon-hybrid chassis with an 800V
              electric architecture — recovering energy on every braking
              phase, updating itself over the air, and learning the way you
              drive.
            </p>
            <div className="mt-8">
              <Button href="/technology" variant="secondary">
                Explore the technology
              </Button>
            </div>
          </Reveal>
          <Reveal from="left" delay={0.1}>
            <div className="grid grid-cols-2 gap-4">
              {[
                { k: "800V", v: "Charging architecture" },
                { k: "0.21", v: "Drag coefficient" },
                { k: "34", v: "Onboard sensors" },
                { k: "OTA", v: "Software updates" },
              ].map((item) => (
                <div
                  key={item.k}
                  className="rounded-2xl border border-carbon-700 bg-carbon-850 p-6 transition-colors hover:border-accent-600/40"
                >
                  <p className="text-display text-3xl font-semibold text-accent-400">
                    {item.k}
                  </p>
                  <p className="mt-2 text-xs uppercase tracking-[0.2em] text-steel-400">
                    {item.v}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden bg-carbon-900 py-28 sm:py-40">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(34,211,238,0.08),transparent_60%)]" />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <Reveal>
            <h2 className="text-display text-4xl font-semibold text-steel-100 sm:text-6xl">
              Your APEX is waiting.
            </h2>
            <p className="mx-auto mt-6 max-w-md text-steel-300">
              Build it in 3D, price it live, and take it for a drive — all
              before you leave your chair.
            </p>
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <Button href="/configure" size="lg">
                Start configuring
              </Button>
              <Button href="/test-drive" variant="secondary" size="lg">
                Book a test drive
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
