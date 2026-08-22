import type { Metadata } from "next";
import { listCars } from "@/lib/database/repositories/cars";
import { ensureSeeded } from "@/lib/database/seed";
import { TestDriveForm } from "@/components/forms/TestDriveForm";
import { Reveal } from "@/components/animations/Reveal";

export const metadata: Metadata = {
  title: "Book a Test Drive",
  description:
    "Book a test drive of the APEX R1, X or GT in your city. Feel 780 Nm of instant torque in person.",
};

export const dynamic = "force-dynamic";

export default function TestDrivePage() {
  ensureSeeded();
  const cars = listCars();

  return (
    <div className="min-h-screen bg-carbon-950 pt-28 pb-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
        <div className="lg:col-span-2">
          <Reveal>
            <p className="text-eyebrow">Test drive</p>
            <h1 className="text-display mt-4 text-4xl font-semibold text-steel-100 sm:text-5xl">
              Words are slow. Torque isn&apos;t.
            </h1>
            <p className="mt-6 leading-relaxed text-steel-300">
              Choose your model and city — an APEX product specialist will
              bring the car to you. Every test drive includes a full walk-through
              of the configurator, charging and ownership experience.
            </p>
            <ul className="mt-8 space-y-4 text-sm text-steel-400">
              <li className="flex gap-3"><span className="text-accent-400">01</span> Pick a model and a date that suits you.</li>
              <li className="flex gap-3"><span className="text-accent-400">02</span> We confirm your slot within 24 hours.</li>
              <li className="flex gap-3"><span className="text-accent-400">03</span> Drive. Ask anything. No sales pressure.</li>
            </ul>
          </Reveal>
        </div>
        <div className="lg:col-span-3">
          <Reveal delay={0.1}>
            <TestDriveForm cars={cars} />
          </Reveal>
        </div>
      </div>
    </div>
  );
}
