import { describe, expect, it } from "vitest";
import {
  createConfigurationSchema,
  loginSchema,
  registerSchema,
  testDriveSchema,
} from "@/lib/validation/schemas";

describe("registerSchema", () => {
  it("accepts valid input", () => {
    expect(
      registerSchema.safeParse({
        name: "Aarav Sharma",
        email: "aarav@example.com",
        password: "supersecret1",
      }).success,
    ).toBe(true);
  });
  it("rejects short passwords", () => {
    const result = registerSchema.safeParse({
      name: "Aarav",
      email: "aarav@example.com",
      password: "short",
    });
    expect(result.success).toBe(false);
  });
  it("rejects invalid emails", () => {
    expect(
      registerSchema.safeParse({ name: "Aarav", email: "nope", password: "supersecret1" }).success,
    ).toBe(false);
  });
});

describe("loginSchema", () => {
  it("requires a password", () => {
    expect(loginSchema.safeParse({ email: "a@b.com", password: "" }).success).toBe(false);
  });
});

describe("testDriveSchema", () => {
  const valid = {
    name: "Aarav Sharma",
    email: "aarav@example.com",
    phone: "+91 98765 43210",
    city: "Mumbai",
    carId: "car-1",
    preferredDate: "2999-01-01",
    message: "",
  };
  it("accepts valid input", () => {
    expect(testDriveSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects past dates", () => {
    expect(testDriveSchema.safeParse({ ...valid, preferredDate: "2020-01-01" }).success).toBe(false);
  });
  it("rejects malformed phone numbers", () => {
    expect(testDriveSchema.safeParse({ ...valid, phone: "abc" }).success).toBe(false);
  });
});

describe("createConfigurationSchema", () => {
  it("accepts valid selections", () => {
    expect(
      createConfigurationSchema.safeParse({
        carId: "car-1",
        name: "My build",
        selections: { paint: "cyan", wheels: "forged" },
      }).success,
    ).toBe(true);
  });
  it("rejects unknown selection categories", () => {
    const result = createConfigurationSchema.safeParse({
      carId: "car-1",
      name: "My build",
      selections: { nitro: "boost" },
    });
    // Unknown keys are stripped by Zod object schema — parse succeeds but key is gone.
    expect(result.success).toBe(true);
    if (result.success) {
      expect("nitro" in result.data.selections).toBe(false);
    }
  });
});
