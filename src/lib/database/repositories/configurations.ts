import { getDb, newId } from "../db";
import type {
  ConfigSelections,
  Configuration,
  ConfigurationWithCar,
} from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

function rowToConfiguration(row: any): Configuration {
  return {
    id: row.id,
    userId: row.user_id,
    carId: row.car_id,
    name: row.name,
    selections: JSON.parse(row.selections) as ConfigSelections,
    totalPrice: Number(row.total_price),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function rowToConfigurationWithCar(row: any): ConfigurationWithCar {
  return {
    ...rowToConfiguration(row),
    car: {
      id: row.car_id,
      slug: row.car_slug,
      name: row.car_name,
      type: row.car_type,
      basePrice: Number(row.car_base_price),
      heroImage: row.car_hero_image,
    },
  };
}

const WITH_CAR_SELECT = `
  SELECT c.*, k.slug AS car_slug, k.name AS car_name, k.type AS car_type,
         k.base_price AS car_base_price, k.hero_image AS car_hero_image
  FROM configurations c JOIN cars k ON k.id = c.car_id`;

export function createConfiguration(input: {
  userId: string;
  carId: string;
  name: string;
  selections: ConfigSelections;
  totalPrice: number;
}): Configuration {
  const id = newId();
  getDb()
    .prepare(
      `INSERT INTO configurations (id, user_id, car_id, name, selections, total_price)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      id,
      input.userId,
      input.carId,
      input.name,
      JSON.stringify(input.selections),
      input.totalPrice,
    );
  return getConfigurationById(id)!;
}

export function getConfigurationById(id: string): Configuration | null {
  const row = getDb()
    .prepare("SELECT * FROM configurations WHERE id = ?")
    .get(id);
  return row ? rowToConfiguration(row) : null;
}

export function listConfigurationsByUser(
  userId: string,
): ConfigurationWithCar[] {
  const rows = getDb()
    .prepare(`${WITH_CAR_SELECT} WHERE c.user_id = ? ORDER BY c.updated_at DESC`)
    .all(userId);
  return rows.map(rowToConfigurationWithCar);
}

export function listAllConfigurations(): ConfigurationWithCar[] {
  const rows = getDb()
    .prepare(`${WITH_CAR_SELECT} ORDER BY c.updated_at DESC LIMIT 200`)
    .all();
  return rows.map(rowToConfigurationWithCar);
}

export function updateConfiguration(
  id: string,
  input: { name?: string; selections?: ConfigSelections; totalPrice?: number },
): Configuration | null {
  const existing = getConfigurationById(id);
  if (!existing) return null;
  const merged = {
    name: input.name ?? existing.name,
    selections: input.selections ?? existing.selections,
    totalPrice: input.totalPrice ?? existing.totalPrice,
  };
  getDb()
    .prepare(
      `UPDATE configurations SET name = ?, selections = ?, total_price = ?,
        updated_at = datetime('now') WHERE id = ?`,
    )
    .run(merged.name, JSON.stringify(merged.selections), merged.totalPrice, id);
  return getConfigurationById(id);
}

export function deleteConfiguration(id: string): boolean {
  const result = getDb()
    .prepare("DELETE FROM configurations WHERE id = ?")
    .run(id);
  return result.changes > 0;
}

export function countConfigurations(): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS n FROM configurations")
    .get() as any;
  return Number(row.n);
}
