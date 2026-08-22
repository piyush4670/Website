"use client";

import { motion, useReducedMotion } from "framer-motion";

/** Animated battery pack schematic. */
export function BatteryVisual() {
  const reduced = useReducedMotion();
  return (
    <div className="rounded-2xl border border-carbon-700 bg-carbon-900 p-8">
      <p className="text-xs uppercase tracking-[0.25em] text-steel-400">
        Cell-to-pack architecture
      </p>
      <svg viewBox="0 0 400 220" className="mt-6 w-full" role="img" aria-label="Battery pack schematic: 12 modules in a skateboard layout with motors front and rear">
        {/* Pack outline */}
        <rect x="40" y="60" width="320" height="100" rx="12" fill="none" stroke="#2a323c" strokeWidth="2" />
        {/* Cells */}
        {Array.from({ length: 6 }).map((_, col) =>
          Array.from({ length: 2 }).map((_, row) => (
            <motion.rect
              key={`${col}-${row}`}
              x={54 + col * 50}
              y={72 + row * 42}
              width={40}
              height={34}
              rx={5}
              fill="#101318"
              stroke="#22d3ee"
              strokeOpacity={0.5}
              initial={reduced ? undefined : { opacity: 0.25 }}
              whileInView={reduced ? undefined : { opacity: [0.25, 1, 0.6] }}
              viewport={{ once: true }}
              transition={{ delay: (col * 2 + row) * 0.08, duration: 1.2 }}
            />
          )),
        )}
        {/* Motors */}
        <circle cx="24" cy="110" r="14" fill="none" stroke="#97a1ae" strokeWidth="2" />
        <circle cx="376" cy="110" r="14" fill="none" stroke="#97a1ae" strokeWidth="2" />
        <text x="24" y="145" textAnchor="middle" fill="#6b7684" fontSize="9" fontFamily="monospace">MOTOR</text>
        <text x="376" y="145" textAnchor="middle" fill="#6b7684" fontSize="9" fontFamily="monospace">MOTOR</text>
        {/* Current flow line */}
        <motion.line
          x1="38"
          y1="110"
          x2="362"
          y2="110"
          stroke="#22d3ee"
          strokeWidth="1.5"
          strokeDasharray="6 8"
          initial={{ strokeDashoffset: 0 }}
          animate={reduced ? undefined : { strokeDashoffset: [-56] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: "linear" }}
          opacity={0.6}
        />
      </svg>
      <div className="mt-4 flex justify-between text-[10px] uppercase tracking-[0.2em] text-steel-500">
        <span>105 kWh · nickel-rich NMC</span>
        <span>Liquid cooled</span>
      </div>
    </div>
  );
}

/** Animated DC fast-charging curve. */
export function ChargeCurve() {
  const reduced = useReducedMotion();
  // Realistic-ish charge curve points (SOC% -> kW)
  const path = "M 40 40 L 90 32 L 150 36 L 210 70 L 270 110 L 330 150 L 360 165";
  return (
    <div className="rounded-2xl border border-carbon-700 bg-carbon-900 p-8">
      <p className="text-xs uppercase tracking-[0.25em] text-steel-400">
        DC charge curve · 10 → 80%
      </p>
      <svg viewBox="0 0 400 210" className="mt-6 w-full" role="img" aria-label="Charging power curve peaking at 350 kilowatts">
        {/* Grid */}
        {[40, 80, 120, 160].map((y) => (
          <line key={y} x1="40" y1={y} x2="360" y2={y} stroke="#1d232b" strokeWidth="1" />
        ))}
        <text x="10" y="44" fill="#6b7684" fontSize="9" fontFamily="monospace">350</text>
        <text x="10" y="124" fill="#6b7684" fontSize="9" fontFamily="monospace">175</text>
        <text x="10" y="184" fill="#6b7684" fontSize="9" fontFamily="monospace">kW</text>
        {/* Curve */}
        <motion.path
          d={path}
          fill="none"
          stroke="#22d3ee"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={reduced ? undefined : { pathLength: 0 }}
          whileInView={reduced ? undefined : { pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.8, ease: "easeOut" }}
        />
        {/* Fill under curve */}
        <path d={`${path} L 360 180 L 40 180 Z`} fill="url(#chargeGradient)" opacity="0.15" />
        <defs>
          <linearGradient id="chargeGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>
        <line x1="40" y1="180" x2="360" y2="180" stroke="#2a323c" strokeWidth="1.5" />
        <text x="40" y="198" fill="#6b7684" fontSize="9" fontFamily="monospace">10%</text>
        <text x="345" y="198" fill="#6b7684" fontSize="9" fontFamily="monospace">80%</text>
      </svg>
      <div className="mt-4 flex justify-between text-[10px] uppercase tracking-[0.2em] text-steel-500">
        <span>Peak 350 kW</span>
        <span>22 min · 10–80%</span>
      </div>
    </div>
  );
}
