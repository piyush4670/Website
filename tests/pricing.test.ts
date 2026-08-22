import { describe, expect, it } from "vitest";
import {
  computePrice,
  defaultSelections,
  formatINR,
  formatINRCompact,
  normalizeSelections,
  validateSelections,
} from "@/lib/pricing/engine";
import type { CarOption } from "@/types";

const options: CarOption[] = [
  { id: "1", carId: "car1", category: "paint", code: "black", name: "Black", description: null, price: 0, hex: "#000", isDefault: true, sort: 0 },
  { id: "2", carId: "car1", category: "paint", code: "cyan", name: "Cyan", description: null, price: 120_000, hex: "#0ff", isDefault: false, sort: 1 },
  { id: "3", carId: "car1", category: "wheels", code: "aero", name: "Aero", description: null, price: 0, hex: null, isDefault: true, sort: 0 },
  { id: "4", carId: "car1", category: "wheels", code: "forged", name: "Forged", description: null, price: 260_000, hex: null, isDefault: false, sort: 1 },
  { id: "5", carId: "car1", category: "tech", code: "standard", name: "Standard", description: null, price: 0, hex: null, isDefault: true, sort: 0 },
  { id: "6", carId: "car1", category: "tech", code: "premium", name: "Premium", description: null, price: 150_000, hex: null, isDefault: false, sort: 1 },
];

const car = { basePrice: 4_500_000 };

describe("defaultSelections", () => {
  it("picks the default option per category", () => {
    const selections = defaultSelections(options);
    expect(selections.paint).toBe("black");
    expect(selections.wheels).toBe("aero");
    expect(selections.tech).toBe("standard");
  });
});

describe("computePrice", () => {
  it("returns base price when all options are default/zero cost", () => {
    const breakdown = computePrice(car, options, defaultSelections(options));
    expect(breakdown.total).toBe(4_500_000);
    expect(breakdown.lines).toHaveLength(0);
    expect(breakdown.optionsTotal).toBe(0);
  });

  it("adds priced options to the total", () => {
    const breakdown = computePrice(car, options, {
      paint: "cyan",
      wheels: "forged",
      tech: "premium",
    });
    expect(breakdown.optionsTotal).toBe(120_000 + 260_000 + 150_000);
    expect(breakdown.total).toBe(4_500_000 + 530_000);
    expect(breakdown.lines.map((l) => l.code)).toEqual(["cyan", "forged", "premium"]);
  });

  it("ignores unknown codes rather than crashing", () => {
    const breakdown = computePrice(car, options, { paint: "does-not-exist" });
    expect(breakdown.total).toBe(4_500_000);
  });
});

describe("normalizeSelections", () => {
  it("fills missing categories with defaults and drops invalid codes", () => {
    const normalized = normalizeSelections(options, { paint: "cyan", wheels: "bogus" });
    expect(normalized.paint).toBe("cyan");
    expect(normalized.wheels).toBe("aero"); // fell back to default
    expect(normalized.tech).toBe("standard");
  });
});

describe("validateSelections", () => {
  it("accepts valid selections", () => {
    expect(validateSelections(options, { paint: "cyan" }).valid).toBe(true);
  });
  it("rejects unknown codes", () => {
    const result = validateSelections(options, { paint: "nope" });
    expect(result.valid).toBe(false);
    expect(result.invalid).toContain("paint:nope");
  });
});

describe("INR formatting", () => {
  it("uses the Indian numbering system", () => {
    expect(formatINR(4_500_000)).toBe("₹45,00,000");
    expect(formatINR(530_000)).toBe("₹5,30,000");
  });
  it("compacts to lakh/crore", () => {
    expect(formatINRCompact(4_500_000)).toBe("₹45.0 L");
    expect(formatINRCompact(12_000_000)).toBe("₹1.20 Cr");
  });
});
