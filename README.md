# APEX Motors — 3D Animated Car Website

A production-quality, full-stack automotive experience: a cinematic scroll-driven
3D homepage, a real-time 3D car configurator with live pricing, a relational
database, secure authentication, a test-drive pipeline and a protected admin
dashboard.

![Stack](https://img.shields.io/badge/Next.js-16-black) ![TS](https://img.shields.io/badge/TypeScript-5-blue) ![R3F](https://img.shields.io/badge/React%20Three%20Fiber-9-orange)

---

## 1. Overview

APEX Motors is a fictional next-generation EV brand. The site combines:

- **Cinematic hero** — a pinned, scroll-driven 3D scene where the camera
  approaches, orbits and closes in on the car across four narrative phases.
- **3D configurator** (`/configure`) — paint, finish, wheels, calipers,
  interior, seats, dashboard, tech packages, spoiler, roof, lighting and aero,
  all updating the 3D model instantly with a live INR price breakdown.
- **Full backend** — REST API, SQLite database, JWT session auth, bcrypt
  password hashing, rate limiting, server-side validation with Zod.
- **Admin dashboard** (`/admin`) — models CRUD, test-drive pipeline,
  saved configurations and user overview, protected server-side.

## 2. Features

| Area | Details |
| --- | --- |
| 3D | React Three Fiber viewer with orbit controls, camera presets (studio/front/side/rear/wheels/interior), headlight toggle, procedural fallback car, GLB drop-in support |
| Configurator | 12 option categories, animated transitions, deep-linking (`/configure?car=apex-x`), save/edit/delete configurations |
| Pricing | Central pricing engine (`src/lib/pricing/engine.ts`) — totals are always derived server-side from base price + options; the client never dictates a price |
| Auth | Register / login / logout, httpOnly JWT cookie, bcrypt hashing, role-based admin authorization re-checked in the database on every request |
| Pages | Home, `/models`, `/models/[slug]`, `/configure`, `/technology`, `/performance`, `/test-drive`, `/about`, `/account`, `/admin`, `/login`, `/register` |
| UX | Loading screen with progress, skeleton states, toasts, empty states, custom cursor (desktop only), `prefers-reduced-motion` support |
| SEO | Per-page metadata, Open Graph, JSON-LD for car pages, `sitemap.xml`, `robots.txt` |
| Tests | 29 unit tests: pricing engine, validation schemas, repositories, sessions, rate limiter |

## 3. Tech stack

- **Frontend**: Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Three.js · React Three Fiber · Drei · Framer Motion
- **Backend**: Next.js API routes (Node runtime)
- **Database**: SQLite via Node's built-in `node:sqlite` (zero native deps) — schema + repositories isolated in `src/lib/database` for easy PostgreSQL/Prisma migration
- **Auth**: `jose` (JWT) + `bcryptjs`
- **Validation**: Zod (shared client/server schemas)
- **Tests**: Vitest

## 4. Installation

```bash
npm install
npm run db:setup     # creates ./data/apex.db and seeds sample data
npm run dev          # http://localhost:3000
```

Node 22.5+ is required (for the built-in `node:sqlite` driver).

## 5. Environment variables

Copy `.env.example` to `.env`:

| Variable | Purpose | Default |
| --- | --- | --- |
| `DATABASE_URL` | SQLite path (`file:./data/apex.db`) | `./data/apex.db` |
| `AUTH_SECRET` | JWT signing secret (`openssl rand -base64 32`) | dev fallback (change in prod) |
| `NEXT_PUBLIC_APP_URL` | Canonical URL for SEO/sitemap | `http://localhost:3000` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | First-seed admin credentials | `admin@apexmotors.dev` / `admin1234` |

No secrets are ever exposed to the frontend; only `NEXT_PUBLIC_*` reaches the client.

## 6. Database

- Schema: `src/lib/database/schema.ts` (users, cars, car_options, car_images,
  configurations, test_drive_requests, favorites — with FKs and indexes).
- Repositories: `src/lib/database/repositories/*` — the only code touching SQL.
- Commands:
  - `npm run db:setup` — create + seed
  - `npm run db:seed` — seed only (idempotent)
  - `npm run db:reset` — wipe and re-seed
- The app also **self-seeds lazily** on first API/page hit, so a fresh clone
  works with just `npm install && npm run dev`.

**Migrating to PostgreSQL/Prisma:** port the DDL in `schema.ts` to
`prisma/schema.prisma` and re-implement the repository functions; nothing
outside `src/lib/database` changes.

## 7. Demo accounts (seeded)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@apexmotors.dev` | `admin1234` |
| User | `demo@apexmotors.dev` | `demo1234` |

## 8. Scripts

```bash
npm run dev        # dev server
npm run build      # production build
npm run start      # serve production build
npm run lint       # eslint
npm test           # vitest (29 tests)
```

## 9. 3D model

The site ships with a **procedural car** so the 3D experience works out of the
box. To use a real model:

1. Place a GLB at `public/models/car.glb` (Draco/Meshopt-compressed, ideally < 6 MB):
   `npx gltf-transform optimize input.glb car.glb --compress draco`
2. The app detects it automatically (HEAD request) and swaps it in.
3. For configurator recolouring, name meshes/materials with `body`/`paint`,
   `caliper`, `interior`/`seat`, `glass`. See `public/models/README.md`.

## 10. API

All responses use `{ ok: true, data }` or `{ ok: false, error: { code, message, fields? } }`.

### Public
| Method | Route | Notes |
| --- | --- | --- |
| GET | `/api/cars` | list models |
| GET | `/api/cars/:idOrSlug` | model + options + images |
| POST | `/api/test-drive` | rate-limited, Zod-validated |
| POST | `/api/auth/register` | 201, sets session cookie |
| POST | `/api/auth/login` | rate-limited |
| POST | `/api/auth/logout` | clears cookie |

### Authenticated
| Method | Route | Notes |
| --- | --- | --- |
| GET | `/api/user/profile` | user + configurations + favorites |
| GET/POST | `/api/configurations` | price always recomputed server-side |
| GET/PUT/DELETE | `/api/configurations/:id` | owner or admin only |
| GET/POST | `/api/favorites` | toggle favourite |

### Admin (role verified server-side per request)
| Method | Route |
| --- | --- |
| GET | `/api/admin/users` · `/api/admin/configurations` · `/api/admin/test-drives` |
| PUT | `/api/admin/test-drives/:id` (status) |
| POST | `/api/admin/cars` |
| PUT/DELETE | `/api/admin/cars/:id` |

Status codes: 400 validation · 401 unauthenticated · 403 forbidden ·
404 not found · 409 conflict · 429 rate-limited · 500 generic (internals never leak).

## 11. Admin setup

The first seed creates the admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD` (or the
defaults above). `/admin` is protected by a server layout **and** every
`/api/admin/*` route re-verifies the role against the database.

## 12. Deployment

```bash
npm run build && npm run start
```

- Set a real `AUTH_SECRET` and change the admin password.
- SQLite needs a persistent disk (`DATABASE_URL=file:/var/data/apex.db`) —
  suits a single-instance VPS/Fly/Railway deployment. For serverless
  (Vercel), swap the database layer for Postgres (see §6).
- The in-memory rate limiter is per-instance; use Redis for multi-instance.

## 13. Project structure

```
src/
├── app/                  # routes + API
│   ├── api/              # REST endpoints
│   ├── models/[slug]/    # dynamic car pages (SSR + JSON-LD)
│   ├── configure/        # 3D configurator
│   └── admin/            # server-gated dashboard
├── components/
│   ├── 3d/               # CarViewer, CarModel, ProceduralCar, HeroScene,
│   │                     # LightingSetup, CameraController, LoadingScreen
│   ├── configurator/     # CarConfigurator
│   ├── navigation/ hero/ cards/ forms/ admin/ animations/ ui/
├── lib/
│   ├── database/         # schema, connection, repositories, seed
│   ├── auth/             # sessions (JWT), rate limiting
│   ├── pricing/          # single-source-of-truth pricing engine
│   ├── validation/       # shared Zod schemas
│   └── api/              # response envelope + typed fetch client
├── hooks/  types/  fonts/
tests/                    # vitest unit tests
scripts/db-setup.ts       # seed/reset CLI
```

## 14. Known limitations

- The bundled 3D car is procedural (primitives) — drop in a GLB for photoreal results.
- `node:sqlite` is marked experimental by Node (stable enough for this use; the warning is cosmetic).
- Rate limiting is in-memory (single instance).
- Gallery images are AI-generated placeholders.
