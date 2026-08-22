// ---------------------------------------------------------------------------
// Shared domain types for APEX Motors
// ---------------------------------------------------------------------------

export type Role = "USER" | "ADMIN";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
}

export interface UserWithPassword extends User {
  passwordHash: string;
}

/** Option categories available in the configurator. */
export type OptionCategory =
  | "paint"
  | "finish"
  | "wheels"
  | "calipers"
  | "interior"
  | "seats"
  | "dashboard"
  | "tech"
  | "spoiler"
  | "roof"
  | "lighting"
  | "aero";

export const OPTION_CATEGORIES: OptionCategory[] = [
  "paint",
  "finish",
  "wheels",
  "calipers",
  "interior",
  "seats",
  "dashboard",
  "tech",
  "spoiler",
  "roof",
  "lighting",
  "aero",
];

export interface CarOption {
  id: string;
  carId: string;
  category: OptionCategory;
  code: string;
  name: string;
  description: string | null;
  /** Price delta in INR (integer rupees). */
  price: number;
  /** Optional hex color swatch (paint / interior / calipers). */
  hex: string | null;
  isDefault: boolean;
  sort: number;
}

export interface CarImage {
  id: string;
  carId: string;
  url: string;
  alt: string;
  sort: number;
}

export interface Car {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  type: string;
  description: string;
  /** Base price in INR (integer rupees). */
  basePrice: number;
  heroImage: string;
  accelSec: number; // 0-100 km/h
  topSpeedKmh: number;
  rangeKm: number;
  powerHp: number;
  torqueNm: number;
  batteryKwh: number;
  chargeTimeMin: number; // 10-80% DC fast charge
  drive: string;
  seats: number;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  wheelbaseMm: number;
  featured: boolean;
  createdAt: string;
}

export interface CarWithDetails extends Car {
  options: CarOption[];
  images: CarImage[];
}

/** Map of category -> selected option code. */
export type ConfigSelections = Partial<Record<OptionCategory, string>>;

export interface Configuration {
  id: string;
  userId: string;
  carId: string;
  name: string;
  selections: ConfigSelections;
  totalPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface ConfigurationWithCar extends Configuration {
  car: Pick<Car, "id" | "slug" | "name" | "type" | "basePrice" | "heroImage">;
}

export type TestDriveStatus = "NEW" | "CONTACTED" | "SCHEDULED" | "CLOSED";

export interface TestDriveRequest {
  id: string;
  userId: string | null;
  carId: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  preferredDate: string;
  message: string | null;
  status: TestDriveStatus;
  createdAt: string;
}

export interface Favorite {
  id: string;
  userId: string;
  carId: string;
  createdAt: string;
}

// -- Pricing ----------------------------------------------------------------

export interface PriceLine {
  category: OptionCategory;
  code: string;
  name: string;
  price: number;
}

export interface PriceBreakdown {
  basePrice: number;
  lines: PriceLine[];
  optionsTotal: number;
  total: number;
}

// -- API envelope -----------------------------------------------------------

export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiFailure {
  ok: false;
  error: { code: string; message: string; fields?: Record<string, string> };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;
