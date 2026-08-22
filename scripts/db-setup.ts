/**
 * Database setup / seed script.
 *
 *   npm run db:setup          create schema + seed sample data
 *   npm run db:seed           seed only (no-op when already seeded)
 *   npm run db:reset          delete the database file and re-seed
 */
import { rmSync, existsSync } from "node:fs";
import { getDb, getDbPath, setDb } from "../src/lib/database/db";
import { seedDatabase } from "../src/lib/database/seed";

const args = process.argv.slice(2);
const reset = args.includes("--reset");

const dbPath = getDbPath();

if (reset && dbPath !== ":memory:" && existsSync(dbPath)) {
  rmSync(dbPath);
  rmSync(`${dbPath}-wal`, { force: true });
  rmSync(`${dbPath}-shm`, { force: true });
  setDb(null);
  console.log(`Removed ${dbPath}`);
}

getDb();
const { seeded } = seedDatabase();
console.log(`Database ready at ${dbPath}`);
console.log(seeded ? "Seed data inserted." : "Seed data already present — nothing to do.");
console.log("\nDemo accounts:");
console.log("  admin@apexmotors.dev / admin1234  (ADMIN)");
console.log("  demo@apexmotors.dev  / demo1234   (USER)");
