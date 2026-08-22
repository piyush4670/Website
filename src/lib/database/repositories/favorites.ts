import { getDb, newId } from "../db";
import type { Favorite } from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

function rowToFavorite(row: any): Favorite {
  return {
    id: row.id,
    userId: row.user_id,
    carId: row.car_id,
    createdAt: row.created_at,
  };
}

export function listFavoritesByUser(userId: string): Favorite[] {
  const rows = getDb()
    .prepare("SELECT * FROM favorites WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId);
  return rows.map(rowToFavorite);
}

export function toggleFavorite(
  userId: string,
  carId: string,
): { favorited: boolean } {
  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM favorites WHERE user_id = ? AND car_id = ?")
    .get(userId, carId) as any;
  if (existing) {
    db.prepare("DELETE FROM favorites WHERE id = ?").run(existing.id);
    return { favorited: false };
  }
  db.prepare(
    "INSERT INTO favorites (id, user_id, car_id) VALUES (?, ?, ?)",
  ).run(newId(), userId, carId);
  return { favorited: true };
}
