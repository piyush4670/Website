import { getDb, newId } from "../db";
import type { TestDriveRequest, TestDriveStatus } from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

function rowToRequest(row: any): TestDriveRequest {
  return {
    id: row.id,
    userId: row.user_id ?? null,
    carId: row.car_id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    city: row.city,
    preferredDate: row.preferred_date,
    message: row.message ?? null,
    status: row.status as TestDriveStatus,
    createdAt: row.created_at,
  };
}

export function createTestDriveRequest(input: {
  userId?: string | null;
  carId: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  preferredDate: string;
  message?: string | null;
}): TestDriveRequest {
  const id = newId();
  getDb()
    .prepare(
      `INSERT INTO test_drive_requests
        (id, user_id, car_id, name, email, phone, city, preferred_date, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      id,
      input.userId ?? null,
      input.carId,
      input.name,
      input.email,
      input.phone,
      input.city,
      input.preferredDate,
      input.message ?? null,
    );
  const row = getDb()
    .prepare("SELECT * FROM test_drive_requests WHERE id = ?")
    .get(id);
  return rowToRequest(row);
}

export function listTestDriveRequests(): (TestDriveRequest & {
  carName: string;
})[] {
  const rows = getDb()
    .prepare(
      `SELECT t.*, k.name AS car_name FROM test_drive_requests t
       JOIN cars k ON k.id = t.car_id ORDER BY t.created_at DESC LIMIT 200`,
    )
    .all();
  return rows.map((row: any) => ({
    ...rowToRequest(row),
    carName: row.car_name,
  }));
}

export function updateTestDriveStatus(
  id: string,
  status: TestDriveStatus,
): boolean {
  const result = getDb()
    .prepare("UPDATE test_drive_requests SET status = ? WHERE id = ?")
    .run(status, id);
  return result.changes > 0;
}

export function countTestDriveRequests(): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS n FROM test_drive_requests")
    .get() as any;
  return Number(row.n);
}
