import type {
  Car,
  CarOption,
  ConfigSelections,
  OptionCategory,
  PriceBreakdown,
  PriceLine,
} from "@/types";
import { OPTION_CATEGORIES } from "@/types";

/**
 * Central pricing engine.
 *
 * The final price is ALWAYS derived from (base price + selected options).
 * Nothing else in the app is allowed to compute totals — the configurator UI,
 * the save API and the admin dashboard all call into this module so a single
 * source of truth exists.
 */

/** Returns the default selections for a car (each category's default option). */
export function defaultSelections(options: CarOption[]): ConfigSelections {
  const selections: ConfigSelections = {};
  for (const category of OPTION_CATEGORIES) {
    const inCategory = options.filter((o) => o.category === category);
    if (inCategory.length === 0) continue;
    const def = inCategory.find((o) => o.isDefault) ?? inCategory[0];
    selections[category] = def.code;
  }
  return selections;
}

/**
 * Normalises raw selections against a car's option list:
 * - unknown categories/codes are dropped,
 * - missing categories fall back to the default option.
 */
export function normalizeSelections(
  options: CarOption[],
  raw: ConfigSelections | undefined,
): ConfigSelections {
  const base = defaultSelections(options);
  if (!raw) return base;
  for (const category of OPTION_CATEGORIES) {
    const code = raw[category];
    if (!code) continue;
    const exists = options.some(
      (o) => o.category === category && o.code === code,
    );
    if (exists) base[category] = code;
  }
  return base;
}

/** True when every selected code exists for its category. */
export function validateSelections(
  options: CarOption[],
  selections: ConfigSelections,
): { valid: boolean; invalid: string[] } {
  const invalid: string[] = [];
  for (const [category, code] of Object.entries(selections)) {
    if (!code) continue;
    const exists = options.some(
      (o) => o.category === (category as OptionCategory) && o.code === code,
    );
    if (!exists) invalid.push(`${category}:${code}`);
  }
  return { valid: invalid.length === 0, invalid };
}

/** Computes the full price breakdown for a car + selections. */
export function computePrice(
  car: Pick<Car, "basePrice">,
  options: CarOption[],
  selections: ConfigSelections,
): PriceBreakdown {
  const lines: PriceLine[] = [];
  for (const category of OPTION_CATEGORIES) {
    const code = selections[category];
    if (!code) continue;
    const option = options.find(
      (o) => o.category === category && o.code === code,
    );
    if (!option || option.price === 0) continue;
    lines.push({
      category,
      code: option.code,
      name: option.name,
      price: option.price,
    });
  }
  const optionsTotal = lines.reduce((sum, line) => sum + line.price, 0);
  return {
    basePrice: car.basePrice,
    lines,
    optionsTotal,
    total: car.basePrice + optionsTotal,
  };
}

/** Formats integer rupees using the Indian numbering system: ₹45,00,000 */
export function formatINR(amount: number): string {
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)}`;
}

/** Compact format for cards: ₹45.0L / ₹1.2Cr */
export function formatINRCompact(amount: number): string {
  if (amount >= 10_000_000) return `₹${(amount / 10_000_000).toFixed(2)} Cr`;
  if (amount >= 100_000) return `₹${(amount / 100_000).toFixed(1)} L`;
  return formatINR(amount);
}
