import type { Metadata } from "next";
import { Reveal } from "@/components/animations/Reveal";
import { CountUp } from "@/components/animations/CountUp";
import { Button } from "@/components/ui/Button";
import { BatteryVisual, ChargeCurve } from "@/components/technology/TechVisuals";

export const metadata: Metadata = {
  title: "Technology",
  description:
    "Inside the APEX 800V electric architecture: battery, intelligent drive, charging and connectivity.",
};

export default function TechnologyPage() {
  return (
    <div className="bg-carbon-950 pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Intro */}
        <Reveal>
          <p className="text-eyebrow">Technology</p>
          <h1 className="text-display mt-4 max-w-2xl text-4xl font-semibold text-steel-100 sm:text-6xl">
            Hardware you feel. Software you don&apos;t.
          </h1>
          <p className="mt-6 max-w-xl leading-relaxed text-steel-300">
            Every APEX shares one platform: an 800-volt electric architecture,
            a carbon-hybrid structure and a software stack that improves while
            you sleep.
          </p>
        </Reveal>

        {/* Electric architecture */}
        <section aria-labelledby="arch-heading" className="mt-24 grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <p className="text-eyebrow">01 — Electric architecture</p>
            <h2 id="arch-heading" className="text-display mt-3 text-3xl font-semibold text-steel-100 sm:text-4xl">
              The 800V skateboard.
            </h2>
            <p className="mt-5 leading-relaxed text-steel-300">
              The battery is the floor; the motors sit millimetres from the
              wheels they drive. Running at 800 volts halves current for the
              same power — thinner cables, less heat, faster charging, and a
              chassis stiffer than any combustion platform we could have built.
            </p>
            <dl className="mt-8 grid grid-cols-3 gap-4">
              {[
                { k: "800V", v: "System voltage" },
                { k: "48:52", v: "Weight balance" },
                { k: "-31 mm", v: "Centre of gravity vs. ICE" },
              ].map((item) => (
                <div key={item.v} className="rounded-xl border border-carbon-700 bg-carbon-900 p-4">
                  <dt className="sr-only">{item.v}</dt>
                  <dd className="text-display text-xl font-semibold text-accent-400">{item.k}</dd>
                  <dd className="mt-1 text-[10px] uppercase tracking-[0.18em] text-steel-400">{item.v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal from="left" delay={0.1}>
            <BatteryVisual />
          </Reveal>
        </section>

        {/* Intelligent drive */}
        <section aria-labelledby="drive-heading" className="mt-28">
          <Reveal>
            <p className="text-eyebrow">02 — Intelligent drive</p>
            <h2 id="drive-heading" className="text-display mt-3 max-w-lg text-3xl font-semibold text-steel-100 sm:text-4xl">
              34 sensors. One calm decision at a time.
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "Adaptive Pilot", body: "Level 2+ assistance holds lane, speed and distance across highways and mapped city corridors." },
              { title: "Laser Vision", body: "Long-range lidar and 8 cameras build a 360° model of the road, refreshed 40 times a second." },
              { title: "Predictive Chassis", body: "The suspension reads the road surface ahead and preloads each damper before the wheel arrives." },
              { title: "Guardian Braking", body: "Emergency braking with intersection, cyclist and low-light pedestrian detection as standard." },
            ].map((card, i) => (
              <Reveal key={card.title} delay={i * 0.08}>
                <div className="h-full rounded-2xl border border-carbon-700 bg-carbon-900 p-6 transition-colors hover:border-accent-600/40">
                  <p className="text-display text-lg font-semibold text-steel-100">{card.title}</p>
                  <p className="mt-3 text-sm leading-relaxed text-steel-400">{card.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Battery + charging */}
        <section aria-labelledby="battery-heading" className="mt-28 grid items-center gap-12 lg:grid-cols-2">
          <Reveal from="right" className="order-2 lg:order-1">
            <ChargeCurve />
          </Reveal>
          <Reveal className="order-1 lg:order-2">
            <p className="text-eyebrow">03 — Battery &amp; charging</p>
            <h2 id="battery-heading" className="text-display mt-3 text-3xl font-semibold text-steel-100 sm:text-4xl">
              22 minutes to 80%.
            </h2>
            <p className="mt-5 leading-relaxed text-steel-300">
              Up to 105 kWh of nickel-rich cells, liquid-cooled cell-to-pack.
              Pre-conditioning starts automatically when you navigate to a
              charger, so you arrive at peak charging temperature.
            </p>
            <dl className="mt-8 space-y-4">
              {[
                { label: "Capacity", value: 105, suffix: " kWh", note: "APEX X long range pack" },
                { label: "Range", value: 620, suffix: " km", note: "WLTP, APEX R1" },
                { label: "Peak charge rate", value: 350, suffix: " kW", note: "800V DC fast charging" },
              ].map((row) => (
                <div key={row.label} className="flex items-baseline justify-between border-b border-carbon-800 pb-3">
                  <dt className="text-sm text-steel-400">{row.label}</dt>
                  <dd className="text-right">
                    <span className="text-display text-2xl font-semibold text-steel-100">
                      <CountUp value={row.value} suffix={row.suffix} />
                    </span>
                    <span className="block text-[10px] uppercase tracking-[0.15em] text-steel-500">{row.note}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </section>

        {/* Connectivity */}
        <section aria-labelledby="connect-heading" className="mt-28">
          <Reveal>
            <p className="text-eyebrow">04 — Connectivity</p>
            <h2 id="connect-heading" className="text-display mt-3 max-w-lg text-3xl font-semibold text-steel-100 sm:text-4xl">
              The car is the app.
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "APEX App", body: "Pre-condition the cabin, check charge, locate the car and share digital keys with family." },
              { title: "Remote Controls", body: "Lock, unlock, vent, summon lights and horn from anywhere with end-to-end encryption." },
              { title: "OTA Updates", body: "Monthly over-the-air releases add range, features and refinement — free for life." },
              { title: "Charging Navigation", body: "Route planning across 12,000+ fast chargers with live availability and pricing." },
            ].map((card, i) => (
              <Reveal key={card.title} delay={i * 0.08}>
                <div className="h-full rounded-2xl border border-carbon-700 bg-carbon-900 p-6 transition-colors hover:border-accent-600/40">
                  <p className="text-display text-lg font-semibold text-steel-100">{card.title}</p>
                  <p className="mt-3 text-sm leading-relaxed text-steel-400">{card.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <div className="mt-24 text-center">
          <Reveal>
            <Button href="/configure" size="lg">
              Experience it in the configurator
            </Button>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
