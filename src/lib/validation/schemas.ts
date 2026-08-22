import { z } from "zod";
import { OPTION_CATEGORIES } from "@/types";

/** Shared Zod schemas — used on both client (forms) and server (API routes). */

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address").max(200),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const selectionsShape = Object.fromEntries(
  OPTION_CATEGORIES.map((c) => [c, z.string().max(60).optional()]),
);

export const selectionsSchema = z.object(selectionsShape);

export const createConfigurationSchema = z.object({
  carId: z.string().min(1, "Car is required"),
  name: z.string().trim().min(1, "Name is required").max(80),
  selections: selectionsSchema,
});

export const updateConfigurationSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  selections: selectionsSchema.optional(),
});

export const testDriveSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address").max(200),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9][0-9 \-()]{7,17}$/, "Enter a valid phone number"),
  city: z.string().trim().min(2, "City is required").max(80),
  carId: z.string().min(1, "Choose a model"),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date")
    .refine((d) => {
      const date = new Date(`${d}T00:00:00Z`);
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      return !Number.isNaN(date.getTime()) && date.getTime() >= today.getTime();
    }, "Choose a future date"),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const carInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, dashes")
    .max(60),
  name: z.string().trim().min(2).max(80),
  tagline: z.string().trim().min(2).max(160),
  type: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(4000),
  basePrice: z.number().int().min(0),
  heroImage: z.string().trim().max(400),
  accelSec: z.number().min(0).max(60),
  topSpeedKmh: z.number().int().min(0).max(1000),
  rangeKm: z.number().int().min(0).max(5000),
  powerHp: z.number().int().min(0).max(5000),
  torqueNm: z.number().int().min(0).max(10000),
  batteryKwh: z.number().min(0).max(1000),
  chargeTimeMin: z.number().int().min(0).max(10000),
  drive: z.string().trim().min(2).max(60),
  seats: z.number().int().min(1).max(9),
  lengthMm: z.number().int().min(0).max(20000),
  widthMm: z.number().int().min(0).max(5000),
  heightMm: z.number().int().min(0).max(5000),
  wheelbaseMm: z.number().int().min(0).max(10000),
  featured: z.boolean().optional(),
});

export const testDriveStatusSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "SCHEDULED", "CLOSED"]),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type TestDriveInput = z.infer<typeof testDriveSchema>;
export type CreateConfigurationInput = z.infer<typeof createConfigurationSchema>;
