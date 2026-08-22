import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { SCHEMA_SQL } from "./schema";

/**
 * SQLite connection (Node built-in driver, zero native deps).
 *
 * Swap-out path: everything outside this folder talks to typed repository
 * functions, so replacing this module with a Prisma/Postgres client only
 * requires re-implementing the repositories.
 */

let db: DatabaseSync | null = null;

declare global {
  var __apexDb: DatabaseSync | undefined;
}

export function getDbPath(): string {
  return (
    process.env.DATABASE_URL?.replace(/^file:/, "") ??
    path.join(process.cwd(), "data", "apex.db")
  );
}

export function getDb(): DatabaseSync {
  // Reuse across HMR reloads in dev.
  if (globalThis.__apexDb) return globalThis.__apexDb;
  if (db) return db;
  const dbPath = getDbPath();
  if (dbPath !== ":memory:") {
    mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  db = new DatabaseSync(dbPath);
  db.exec(SCHEMA_SQL);
  globalThis.__apexDb = db;
  return db;
}

/** Used by tests to run against an isolated in-memory database. */
export function createTestDb(): DatabaseSync {
  const testDb = new DatabaseSync(":memory:");
  testDb.exec(SCHEMA_SQL);
  return testDb;
}

/** Inject a database (tests). Pass null to reset to the default file db. */
export function setDb(next: DatabaseSync | null): void {
  db = next;
  globalThis.__apexDb = next ?? undefined;
}

export function newId(): string {
  return randomUUID();
}
