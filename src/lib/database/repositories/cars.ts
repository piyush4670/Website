import { getDb, newId } from "../db";
import type {
  Car,
  CarImage,
  CarOption,
  CarWithDetails,
  OptionCategory,
} from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

function rowToCar(row: any): Car {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    type: row.type,
    description: row.description,
    basePrice: Number(row.base_price),
    heroImage: row.hero_image,
    accelSec: Number(row.accel_sec),
    topSpeedKmh: Number(row.top_speed_kmh),
    rangeKm: Number(row.range_km),
    powerHp: Number(row.power_hp),
    torqueNm: Number(row.torque_nm),
    batteryKwh: Number(row.battery_kwh),
    chargeTimeMin: Number(row.charge_time_min),
    drive: row.drive,
    seats: Number(row.seats),
    lengthMm: Number(row.length_mm),
    widthMm: Number(row.width_mm),
    heightMm: Number(row.height_mm),
    wheelbaseMm: Number(row.wheelbase_mm),
    featured: Boolean(row.featured),
    createdAt: row.created_at,
  };
}

function rowToOption(row: any): CarOption {
  return {
    id: row.id,
    carId: row.car_id,
    category: row.category as OptionCategory,
    code: row.code,
    name: row.name,
    description: row.description ?? null,
    price: Number(row.price),
    hex: row.hex ?? null,
    isDefault: Boolean(row.is_default),
    sort: Number(row.sort),
  };
}

function rowToImage(row: any): CarImage {
  return {
    id: row.id,
    carId: row.car_id,
    url: row.url,
    alt: row.alt,
    sort: Number(row.sort),
  };
}

export function listCars(): Car[] {
  const rows = getDb()
    .prepare("SELECT * FROM cars ORDER BY base_price ASC")
    .all();
  return rows.map(rowToCar);
}

export function getCarById(id: string): Car | null {
  const row = getDb().prepare("SELECT * FROM cars WHERE id = ?").get(id);
  return row ? rowToCar(row) : null;
}

export function getCarBySlug(slug: string): Car | null {
  const row = getDb().prepare("SELECT * FROM cars WHERE slug = ?").get(slug);
  return row ? rowToCar(row) : null;
}

/** Accepts an id or a slug — car detail routes are slug-based. */
export function getCarByIdOrSlug(idOrSlug: string): Car | null {
  return getCarById(idOrSlug) ?? getCarBySlug(idOrSlug);
}

export function getCarOptions(carId: string): CarOption[] {
  const rows = getDb()
    .prepare(
      "SELECT * FROM car_options WHERE car_id = ? ORDER BY category, sort",
    )
    .all(carId);
  return rows.map(rowToOption);
}

export function getCarImages(carId: string): CarImage[] {
  const rows = getDb()
    .prepare("SELECT * FROM car_images WHERE car_id = ? ORDER BY sort")
    .all(carId);
  return rows.map(rowToImage);
}

export function getCarWithDetails(idOrSlug: string): CarWithDetails | null {
  const car = getCarByIdOrSlug(idOrSlug);
  if (!car) return null;
  return {
    ...car,
    options: getCarOptions(car.id),
    images: getCarImages(car.id),
  };
}

export interface CarInput {
  slug: string;
  name: string;
  tagline: string;
  type: string;
  description: string;
  basePrice: number;
  heroImage: string;
  accelSec: number;
  topSpeedKmh: number;
  rangeKm: number;
  powerHp: number;
  torqueNm: number;
  batteryKwh: number;
  chargeTimeMin: number;
  drive: string;
  seats: number;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  wheelbaseMm: number;
  featured?: boolean;
}

export function createCar(input: CarInput): Car {
  const id = newId();
  getDb()
    .prepare(
      `INSERT INTO cars (id, slug, name, tagline, type, description, base_price,
        hero_image, accel_sec, top_speed_kmh, range_km, power_hp, torque_nm,
        battery_kwh, charge_time_min, drive, seats, length_mm, width_mm,
        height_mm, wheelbase_mm, featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      id,
      input.slug,
      input.name,
      input.tagline,
      input.type,
      input.description,
      input.basePrice,
      input.heroImage,
      input.accelSec,
      input.topSpeedKmh,
      input.rangeKm,
      input.powerHp,
      input.torqueNm,
      input.batteryKwh,
      input.chargeTimeMin,
      input.drive,
      input.seats,
      input.lengthMm,
      input.widthMm,
      input.heightMm,
      input.wheelbaseMm,
      input.featured ? 1 : 0,
    );
  return getCarById(id)!;
}

export function updateCar(id: string, input: Partial<CarInput>): Car | null {
  const existing = getCarById(id);
  if (!existing) return null;
  const merged = { ...existing, ...input };
  getDb()
    .prepare(
      `UPDATE cars SET slug=?, name=?, tagline=?, type=?, description=?,
        base_price=?, hero_image=?, accel_sec=?, top_speed_kmh=?, range_km=?,
        power_hp=?, torque_nm=?, battery_kwh=?, charge_time_min=?, drive=?,
        seats=?, length_mm=?, width_mm=?, height_mm=?, wheelbase_mm=?, featured=?
       WHERE id=?`,
    )
    .run(
      merged.slug,
      merged.name,
      merged.tagline,
      merged.type,
      merged.description,
      merged.basePrice,
      merged.heroImage,
      merged.accelSec,
      merged.topSpeedKmh,
      merged.rangeKm,
      merged.powerHp,
      merged.torqueNm,
      merged.batteryKwh,
      merged.chargeTimeMin,
      merged.drive,
      merged.seats,
      merged.lengthMm,
      merged.widthMm,
      merged.heightMm,
      merged.wheelbaseMm,
      merged.featured ? 1 : 0,
      id,
    );
  return getCarById(id);
}

export function deleteCar(id: string): boolean {
  const result = getDb().prepare("DELETE FROM cars WHERE id = ?").run(id);
  return result.changes > 0;
}

export interface CarOptionInput {
  carId: string;
  category: OptionCategory;
  code: string;
  name: string;
  description?: string | null;
  price: number;
  hex?: string | null;
  isDefault?: boolean;
  sort?: number;
}

export function createCarOption(input: CarOptionInput): CarOption {
  const id = newId();
  getDb()
    .prepare(
      `INSERT INTO car_options (id, car_id, category, code, name, description,
        price, hex, is_default, sort) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      id,
      input.carId,
      input.category,
      input.code,
      input.name,
      input.description ?? null,
      input.price,
      input.hex ?? null,
      input.isDefault ? 1 : 0,
      input.sort ?? 0,
    );
  const row = getDb().prepare("SELECT * FROM car_options WHERE id = ?").get(id);
  return rowToOption(row);
}

export function updateCarOptionPrice(id: string, price: number): boolean {
  const result = getDb()
    .prepare("UPDATE car_options SET price = ? WHERE id = ?")
    .run(price, id);
  return result.changes > 0;
}

export function createCarImage(input: {
  carId: string;
  url: string;
  alt: string;
  sort?: number;
}): CarImage {
  const id = newId();
  getDb()
    .prepare(
      "INSERT INTO car_images (id, car_id, url, alt, sort) VALUES (?, ?, ?, ?, ?)",
    )
    .run(id, input.carId, input.url, input.alt, input.sort ?? 0);
  const row = getDb().prepare("SELECT * FROM car_images WHERE id = ?").get(id);
  return rowToImage(row);
}

export function countCars(): number {
  const row = getDb().prepare("SELECT COUNT(*) AS n FROM cars").get() as any;
  return Number(row.n);
}
