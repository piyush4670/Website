import bcrypt from "bcryptjs";
import { getDb } from "./db";
import {
  countCars,
  createCar,
  createCarImage,
  createCarOption,
} from "./repositories/cars";
import { countUsers, createUser, findUserByEmail } from "./repositories/users";
import type { OptionCategory } from "@/types";

/**
 * Seed data: 3 cars, full option catalogues, gallery images, demo accounts.
 * Idempotent — running twice is a no-op.
 */

interface SeedOption {
  category: OptionCategory;
  code: string;
  name: string;
  description?: string;
  price: number;
  hex?: string;
  isDefault?: boolean;
}

const SHARED_OPTIONS: SeedOption[] = [
  // Exterior — paint
  { category: "paint", code: "midnight-black", name: "Midnight Black", price: 0, hex: "#0b0d10", isDefault: true, description: "Deep obsidian with a mirror-gloss clear coat." },
  { category: "paint", code: "arctic-silver", name: "Arctic Silver", price: 50_000, hex: "#c8ccd2", description: "Liquid-metal silver with fine aluminium flake." },
  { category: "paint", code: "crimson-pulse", name: "Crimson Pulse", price: 90_000, hex: "#8d1120", description: "Six-layer candy red, hand polished." },
  { category: "paint", code: "electric-cyan", name: "Electric Cyan", price: 120_000, hex: "#0e7f96", description: "Signature APEX launch colour with pearl shift." },
  { category: "paint", code: "lunar-white", name: "Lunar White", price: 50_000, hex: "#e8e9eb", description: "Tri-coat pearl white." },
  { category: "paint", code: "graphite-storm", name: "Graphite Storm", price: 70_000, hex: "#3a3f46", description: "Satin graphite with charcoal metallic." },
  // Exterior — finish
  { category: "finish", code: "gloss", name: "Gloss Finish", price: 0, isDefault: true },
  { category: "finish", code: "satin", name: "Satin Finish", price: 140_000, description: "Low-sheen satin protective wrap." },
  { category: "finish", code: "matte", name: "Matte Finish", price: 180_000, description: "Full matte factory finish." },
  // Exterior — wheels
  { category: "wheels", code: "aero-19", name: '19" Aero Flow', price: 0, isDefault: true, description: "Aerodynamic flush-face alloy." },
  { category: "wheels", code: "turbine-20", name: '20" Turbine Forged', price: 120_000, description: "Forged aluminium turbine design." },
  { category: "wheels", code: "vortex-21", name: '21" Vortex Carbon', price: 260_000, description: "Carbon-hybrid barrel, lightest option." },
  // Exterior — calipers
  { category: "calipers", code: "silver", name: "Silver Calipers", price: 0, hex: "#9aa0a8", isDefault: true },
  { category: "calipers", code: "red", name: "Performance Red", price: 40_000, hex: "#c22a2a" },
  { category: "calipers", code: "yellow", name: "Racing Yellow", price: 40_000, hex: "#d9b023" },
  // Interior — colour
  { category: "interior", code: "obsidian", name: "Obsidian Black", price: 0, hex: "#16181c", isDefault: true },
  { category: "interior", code: "bone", name: "Bone White", price: 80_000, hex: "#d9d4c8" },
  { category: "interior", code: "oxblood", name: "Oxblood Red", price: 80_000, hex: "#5a1f24" },
  // Interior — seats
  { category: "seats", code: "sport-textile", name: "Sport Textile", price: 0, isDefault: true, description: "Recycled technical textile." },
  { category: "seats", code: "nappa", name: "Nappa Leather", price: 150_000, description: "Hand-stitched Nappa leather." },
  { category: "seats", code: "alcantara", name: "Alcantara Race", price: 190_000, description: "Alcantara with carbon shell buckets." },
  // Interior — dashboard
  { category: "dashboard", code: "minimal-dark", name: "Minimal Dark", price: 0, isDefault: true },
  { category: "dashboard", code: "open-pore-wood", name: "Open-Pore Wood", price: 60_000 },
  { category: "dashboard", code: "carbon-weave", name: "Carbon Weave", price: 90_000 },
  // Technology
  { category: "tech", code: "standard", name: "Standard Package", price: 0, isDefault: true, description: "15.6\" display, OTA updates, ADAS Level 2." },
  { category: "tech", code: "premium", name: "Premium Package", price: 150_000, description: "AR head-up display, 18-speaker audio, digital key." },
  { category: "tech", code: "performance", name: "Performance Package", price: 280_000, description: "Track telemetry, launch control, adaptive dampers." },
  // Accessories
  { category: "spoiler", code: "none", name: "No Spoiler", price: 0, isDefault: true },
  { category: "spoiler", code: "carbon-lip", name: "Carbon Lip Spoiler", price: 85_000 },
  { category: "spoiler", code: "active-wing", name: "Active Aero Wing", price: 210_000 },
  { category: "roof", code: "body-color", name: "Body Colour Roof", price: 0, isDefault: true },
  { category: "roof", code: "panoramic-glass", name: "Panoramic Glass Roof", price: 110_000 },
  { category: "roof", code: "carbon", name: "Exposed Carbon Roof", price: 190_000 },
  { category: "lighting", code: "led", name: "LED Matrix", price: 0, isDefault: true },
  { category: "lighting", code: "laser", name: "Laser Beam Package", price: 95_000, description: "600 m adaptive laser high-beam." },
  { category: "aero", code: "none", name: "Standard Aero", price: 0, isDefault: true },
  { category: "aero", code: "track-pack", name: "Track Aero Package", price: 240_000, description: "Front splitter, diffuser, side blades." },
];

const CARS = [
  {
    slug: "apex-r1",
    name: "APEX R1",
    tagline: "Electric Performance Coupe",
    type: "Coupe",
    description:
      "The R1 is the sharpest expression of the APEX philosophy: a dual-motor electric coupe with a carbon-hybrid chassis, torque vectoring, and an 800V architecture that recharges as fast as it accelerates. Every surface is shaped in the wind tunnel; every gram is accounted for.",
    basePrice: 4_500_000,
    heroImage: "/images/cars/apex-r1.webp",
    accelSec: 3.2,
    topSpeedKmh: 290,
    rangeKm: 620,
    powerHp: 520,
    torqueNm: 780,
    batteryKwh: 95,
    chargeTimeMin: 22,
    drive: "Dual Motor AWD",
    seats: 4,
    lengthMm: 4642,
    widthMm: 1930,
    heightMm: 1330,
    wheelbaseMm: 2810,
    featured: true,
    bodyColorDefault: "#0b0d10",
  },
  {
    slug: "apex-x",
    name: "APEX X",
    tagline: "Electric SUV",
    type: "SUV",
    description:
      "The X carries the R1's drivetrain into a commanding, five-seat silhouette. Air suspension reads the road 500 times a second, while the panoramic cabin and 580 km of range turn long distances into short stories.",
    basePrice: 5_200_000,
    heroImage: "/images/cars/apex-x.webp",
    accelSec: 4.1,
    topSpeedKmh: 250,
    rangeKm: 580,
    powerHp: 480,
    torqueNm: 820,
    batteryKwh: 105,
    chargeTimeMin: 26,
    drive: "Dual Motor AWD",
    seats: 5,
    lengthMm: 4980,
    widthMm: 1995,
    heightMm: 1640,
    wheelbaseMm: 2995,
    featured: false,
    bodyColorDefault: "#3a3f46",
  },
  {
    slug: "apex-gt",
    name: "APEX GT",
    tagline: "Grand Touring",
    type: "Grand Tourer",
    description:
      "The GT is built for the long way around: 550 horsepower, 600 km of range and a cabin trimmed for continents. Active aero keeps it planted at 300 km/h; the interior keeps you calm at any speed.",
    basePrice: 6_800_000,
    heroImage: "/images/cars/apex-gt.webp",
    accelSec: 3.7,
    topSpeedKmh: 305,
    rangeKm: 600,
    powerHp: 550,
    torqueNm: 850,
    batteryKwh: 100,
    chargeTimeMin: 24,
    drive: "Tri Motor AWD",
    seats: 4,
    lengthMm: 4890,
    widthMm: 1955,
    heightMm: 1395,
    wheelbaseMm: 2900,
    featured: false,
    bodyColorDefault: "#8d1120",
  },
];

export function seedDatabase(): { seeded: boolean } {
  getDb();
  let seeded = false;

  if (countCars() === 0) {
    for (const carData of CARS) {
      const { bodyColorDefault: _c, ...carInput } = carData;
      void _c;
      const car = createCar(carInput);
      SHARED_OPTIONS.forEach((option, index) => {
        createCarOption({ carId: car.id, sort: index, ...option });
      });
      for (let i = 1; i <= 4; i++) {
        createCarImage({
          carId: car.id,
          url: `/images/gallery/${car.slug}-${i}.webp`,
          alt: `${car.name} — studio view ${i}`,
          sort: i,
        });
      }
    }
    seeded = true;
  }

  if (countUsers() === 0) {
    const adminEmail = process.env.ADMIN_EMAIL ?? "admin@apexmotors.dev";
    const adminPassword = process.env.ADMIN_PASSWORD ?? "admin1234";
    if (!findUserByEmail(adminEmail)) {
      createUser({
        email: adminEmail,
        name: "APEX Admin",
        passwordHash: bcrypt.hashSync(adminPassword, 10),
        role: "ADMIN",
      });
    }
    if (!findUserByEmail("demo@apexmotors.dev")) {
      createUser({
        email: "demo@apexmotors.dev",
        name: "Demo Driver",
        passwordHash: bcrypt.hashSync("demo1234", 10),
        role: "USER",
      });
    }
    seeded = true;
  }

  return { seeded };
}

let ensured = false;
/** Called lazily by API routes/pages so a fresh checkout works instantly. */
export function ensureSeeded(): void {
  if (ensured) return;
  ensured = true;
  try {
    seedDatabase();
  } catch (error) {
    console.error("[db] seeding failed:", error);
  }
}
