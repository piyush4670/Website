/**
 * Relational schema for APEX Motors.
 *
 * The database layer is intentionally isolated behind the repositories in
 * this folder. To move to PostgreSQL + Prisma later, port this DDL to
 * `prisma/schema.prisma` and re-implement the repository functions — nothing
 * outside `src/lib/database` needs to change.
 */
export const SCHEMA_SQL = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name          TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'USER' CHECK (role IN ('USER','ADMIN')),
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS cars (
  id             TEXT PRIMARY KEY,
  slug           TEXT NOT NULL UNIQUE,
  name           TEXT NOT NULL,
  tagline        TEXT NOT NULL,
  type           TEXT NOT NULL,
  description    TEXT NOT NULL,
  base_price     INTEGER NOT NULL,
  hero_image     TEXT NOT NULL,
  accel_sec      REAL NOT NULL,
  top_speed_kmh  INTEGER NOT NULL,
  range_km       INTEGER NOT NULL,
  power_hp       INTEGER NOT NULL,
  torque_nm      INTEGER NOT NULL,
  battery_kwh    REAL NOT NULL,
  charge_time_min INTEGER NOT NULL,
  drive          TEXT NOT NULL,
  seats          INTEGER NOT NULL,
  length_mm      INTEGER NOT NULL,
  width_mm       INTEGER NOT NULL,
  height_mm      INTEGER NOT NULL,
  wheelbase_mm   INTEGER NOT NULL,
  featured       INTEGER NOT NULL DEFAULT 0,
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS car_options (
  id          TEXT PRIMARY KEY,
  car_id      TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  category    TEXT NOT NULL,
  code        TEXT NOT NULL,
  name        TEXT NOT NULL,
  description TEXT,
  price       INTEGER NOT NULL DEFAULT 0,
  hex         TEXT,
  is_default  INTEGER NOT NULL DEFAULT 0,
  sort        INTEGER NOT NULL DEFAULT 0,
  UNIQUE (car_id, category, code)
);
CREATE INDEX IF NOT EXISTS idx_car_options_car ON car_options(car_id, category);

CREATE TABLE IF NOT EXISTS car_images (
  id     TEXT PRIMARY KEY,
  car_id TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  url    TEXT NOT NULL,
  alt    TEXT NOT NULL,
  sort   INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_car_images_car ON car_images(car_id);

CREATE TABLE IF NOT EXISTS configurations (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  car_id      TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  selections  TEXT NOT NULL, -- JSON: { category: optionCode }
  total_price INTEGER NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_configurations_user ON configurations(user_id);
CREATE INDEX IF NOT EXISTS idx_configurations_car ON configurations(car_id);

CREATE TABLE IF NOT EXISTS test_drive_requests (
  id             TEXT PRIMARY KEY,
  user_id        TEXT REFERENCES users(id) ON DELETE SET NULL,
  car_id         TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  name           TEXT NOT NULL,
  email          TEXT NOT NULL,
  phone          TEXT NOT NULL,
  city           TEXT NOT NULL,
  preferred_date TEXT NOT NULL,
  message        TEXT,
  status         TEXT NOT NULL DEFAULT 'NEW'
                 CHECK (status IN ('NEW','CONTACTED','SCHEDULED','CLOSED')),
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_test_drives_car ON test_drive_requests(car_id);
CREATE INDEX IF NOT EXISTS idx_test_drives_user ON test_drive_requests(user_id);

CREATE TABLE IF NOT EXISTS favorites (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  car_id     TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, car_id)
);
CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);
`;
