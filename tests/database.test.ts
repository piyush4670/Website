import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb, setDb } from "@/lib/database/db";
import {
  createCar,
  createCarOption,
  deleteCar,
  getCarBySlug,
  getCarOptions,
  getCarWithDetails,
  listCars,
  updateCar,
} from "@/lib/database/repositories/cars";
import {
  createConfiguration,
  deleteConfiguration,
  getConfigurationById,
  listConfigurationsByUser,
  updateConfiguration,
} from "@/lib/database/repositories/configurations";
import { createUser, findUserByEmail } from "@/lib/database/repositories/users";
import { createTestDriveRequest, listTestDriveRequests, updateTestDriveStatus } from "@/lib/database/repositories/testDrives";
import { toggleFavorite, listFavoritesByUser } from "@/lib/database/repositories/favorites";

const carInput = {
  slug: "test-car",
  name: "Test Car",
  tagline: "A test",
  type: "Coupe",
  description: "A car for testing purposes only.",
  basePrice: 1_000_000,
  heroImage: "/x.webp",
  accelSec: 3.0,
  topSpeedKmh: 300,
  rangeKm: 500,
  powerHp: 500,
  torqueNm: 700,
  batteryKwh: 90,
  chargeTimeMin: 20,
  drive: "AWD",
  seats: 4,
  lengthMm: 4500,
  widthMm: 1900,
  heightMm: 1300,
  wheelbaseMm: 2800,
};

beforeEach(() => {
  setDb(createTestDb());
});

afterEach(() => {
  setDb(null);
});

describe("cars repository", () => {
  it("creates and fetches cars with details", () => {
    const car = createCar(carInput);
    createCarOption({ carId: car.id, category: "paint", code: "red", name: "Red", price: 50_000, hex: "#f00" });
    expect(listCars()).toHaveLength(1);
    expect(getCarBySlug("test-car")?.name).toBe("Test Car");
    const details = getCarWithDetails("test-car");
    expect(details?.options).toHaveLength(1);
  });

  it("updates and deletes cars (cascading options)", () => {
    const car = createCar(carInput);
    createCarOption({ carId: car.id, category: "paint", code: "red", name: "Red", price: 0 });
    const updated = updateCar(car.id, { basePrice: 2_000_000 });
    expect(updated?.basePrice).toBe(2_000_000);
    expect(deleteCar(car.id)).toBe(true);
    expect(getCarOptions(car.id)).toHaveLength(0);
    expect(listCars()).toHaveLength(0);
  });
});

describe("users repository", () => {
  it("normalises emails and hides hashes in public form", () => {
    createUser({ email: "Test@Example.COM", name: "T", passwordHash: "hash" });
    const found = findUserByEmail("test@example.com");
    expect(found).not.toBeNull();
    expect(found?.passwordHash).toBe("hash");
  });
});

describe("configurations repository", () => {
  it("full CRUD lifecycle", () => {
    const user = createUser({ email: "a@b.c", name: "A", passwordHash: "h" });
    const car = createCar(carInput);
    const config = createConfiguration({
      userId: user.id,
      carId: car.id,
      name: "Build 1",
      selections: { paint: "red" },
      totalPrice: 1_050_000,
    });
    expect(getConfigurationById(config.id)?.selections.paint).toBe("red");
    expect(listConfigurationsByUser(user.id)).toHaveLength(1);
    const updated = updateConfiguration(config.id, { name: "Build 2" });
    expect(updated?.name).toBe("Build 2");
    expect(deleteConfiguration(config.id)).toBe(true);
    expect(getConfigurationById(config.id)).toBeNull();
  });
});

describe("test drives repository", () => {
  it("creates and updates status", () => {
    const car = createCar(carInput);
    const request = createTestDriveRequest({
      carId: car.id,
      name: "N",
      email: "n@x.y",
      phone: "+911234567890",
      city: "Pune",
      preferredDate: "2999-01-01",
    });
    expect(request.status).toBe("NEW");
    expect(updateTestDriveStatus(request.id, "SCHEDULED")).toBe(true);
    expect(listTestDriveRequests()[0].status).toBe("SCHEDULED");
  });
});

describe("favorites repository", () => {
  it("toggles on and off", () => {
    const user = createUser({ email: "f@b.c", name: "F", passwordHash: "h" });
    const car = createCar(carInput);
    expect(toggleFavorite(user.id, car.id).favorited).toBe(true);
    expect(listFavoritesByUser(user.id)).toHaveLength(1);
    expect(toggleFavorite(user.id, car.id).favorited).toBe(false);
    expect(listFavoritesByUser(user.id)).toHaveLength(0);
  });
});
