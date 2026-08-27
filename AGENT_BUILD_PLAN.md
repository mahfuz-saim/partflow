# Agent build plan — demo software

**Read this entire file before writing code.**  
Source of truth for *what* to build: `SRS-demo.md`.  
This file is *how* to build it so another AI agent can finish unattended.

If a feature is not in this plan, **do not build it**. No dispatch, no login, no QuickBooks API, no warranty portal, no extra nav items.

---

## 0. Mission (give this to the coding agent)

Build a **separated** frontend + backend demo for a commercial kitchen equipment service shop.

One event must be real, not faked:

> Technician uses a thermostat on job WO-19482 → van qty drops → job lists the part → invoice draft lists the same part at the same price.

Six screens. Seeded ABC Commercial Kitchen Service. One-click Reset. Shop English. Looks finished, not like a wireframe.

**Backend stack (required):** Express + TypeScript + Prisma.  
**Database:** SQLite via Prisma (`file:./demo.db`) so a meeting laptop needs no Postgres and Reset can wipe/reseed in one call. Do not switch to Postgres for this demo.

When backend tests and the e2e happy path pass, stop.

---

## 1. Context the agent needs

**Who watches this:** owner of a 8–20 tech commercial kitchen / refrigeration service company. They run paper tickets + Excel + QuickBooks. They do not care about “inventory modules.”

**Pains the UI must make obvious (map every screen to one):**

| ID | Pain | Screen |
|---|---|---|
| P1 | Parts used, never billed | S4 Tech close |
| P2 | Van is a black box | S1 Office home, S2 Van detail |
| P3 | Second trip / closest empty van | S6 Who has + waiting |
| P4 | Invoice late and incomplete | S5 Invoice draft |
| P5 | No history on the fryer | S3 Job + asset |

**Shop English only.** Labels: `Used a part`, `No parts`, `Waiting on part`, `Who has this part`, `Reset demo`. Never: consume, SKU master, work-order entity, sync conflict.

**Presenter flow (8 min):** Office home → VAN-12 → job WO-19482 → switch to Mike’s phone → use Thermostat → back to office (van/job/invoice updated) → WO-19490 who-has harvest board → close on the question screen.

---

## 2. Stack (frozen — do not substitute)

| Layer | Choice | Why |
|---|---|---|
| Backend | Node 20+, Express 4, TypeScript 5, Prisma 5/6, SQLite | Matches the builder; Prisma schema is the model; SQLite = zero ops |
| Runtime | `tsx` for dev (`tsx watch src/index.ts`) | No compile step in the meeting |
| Frontend | React 18, Vite, TypeScript, React Router 6, **Tailwind CSS v4 (or v3)** | Faster layout; still six screens |
| UI kit | **shadcn/ui** (optional but preferred) on top of Tailwind | Buttons, sheets, pills, cards without inventing CSS |
| HTTP | REST JSON, CORS `*`, **camelCase** JSON | Natural for TS on both sides |
| Tests | Backend: Vitest + Supertest; e2e: Playwright | Prove the chain |
| Package mgr | `npm` in `backend/` and `frontend/` | |

**Do not use:** Python, FastAPI, Next.js, Mongo, Redis, Drizzle, TypeORM, Docker-as-requirement, auth libraries, MUI, Chakra.

**Do use Tailwind.** Prefer shadcn/ui (`Button`, `Card`, `Badge`, `Sheet`/`Drawer`, `Select`, `Toast`/`Sonner`). Do not add shadcn components you will not use. **Do not** keep the default shadcn zinc/slate marketing look — map tokens to the shop palette in §8.

**Repo layout (create exactly this):**

```
/home/user/demo/
  README.md
  backend/
    package.json
    tsconfig.json
    .env                 # DATABASE_URL="file:./dev.db"
    .gitignore           # node_modules, dev.db, dist
    prisma/
      schema.prisma
    src/
      index.ts           # listen :8000
      app.ts             # express app, cors, json, /api routes
      prisma.ts          # singleton PrismaClient
      seed.ts            # ALL seed data; export seedDemo()
      routes/
        health.ts
        demo.ts          # POST /api/demo/reset
        office.ts        # GET /api/office/home
        vans.ts
        jobs.ts
        parts.ts
      lib/
        errors.ts        # 400/404 helpers { detail: string }
        invoice.ts       # compute invoice draft from job
    tests/
      setup.ts           # isolated db + seed before each file
      seed.test.ts
      use-part.test.ts
      who-has.test.ts
      close-gate.test.ts
      reset.test.ts
  frontend/
    package.json
    index.html
    vite.config.ts       # proxy /api → http://127.0.0.1:8000
    tsconfig.json
    src/
      main.tsx
      App.tsx
      api.ts
      types.ts
      index.css            # Tailwind + CSS variables for shop palette
      lib/utils.ts         # cn() if using shadcn
      components/
        ui/                # shadcn primitives only as needed
        Header.tsx
        PhoneFrame.tsx
        StatusPill.tsx
        PartRow.tsx
      pages/
        OfficeHome.tsx
        VanDetail.tsx
        JobDetail.tsx
        TechClose.tsx
        InvoiceDraft.tsx
        WhoHas.tsx
        ClosingQuestion.tsx
  e2e/
    playwright.config.ts
    tests/demo-script.spec.ts
```

`ClosingQuestion` is Beat 7, not a 7th product module. Header: **Office** · **Mike’s phone** · **Who has this part** · **Reset demo**. Small text link “End meeting question” is fine.

---

## 3. How to run (README must match)

```bash
# terminal 1 — API
cd backend
npm install
npx prisma generate
npx prisma db push
npx tsx src/seed.ts          # first fill
npm run dev                  # tsx watch src/index.ts  → :8000

# terminal 2 — UI
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

On API startup: if `Technician` count is 0, call `seedDemo()`.

Open `http://127.0.0.1:5173`. Vite proxy:

```ts
server: { proxy: { "/api": "http://127.0.0.1:8000" } }
```

Frontend `api.ts` uses relative `/api/...`. No hardcoded LAN IPs.

`backend/.env`:

```
DATABASE_URL="file:./dev.db"
```

`dev.db` is gitignored. Prisma schema `url = env("DATABASE_URL")`.

Tests **must not** use `dev.db`. Use `file:./test.db` via env in Vitest setup (see §10).

---

## 4. Domain rules (backend must enforce)

1. **One use event** in a **Prisma `$transaction`**: insert `JobPart` (sellPrice snapshot) + decrement `VanStock.qty` + set `job.partsDecision = "used"`. Do not write three unrelated numbers.
2. **Cannot complete** unless `partsDecision` is `used` or `no_parts`.
3. `no_parts`: complete allowed; invoice labor only; van unchanged.
4. Decrement **must not** go below 0. If stock missing or `qty === 0`, HTTP 400 `{ "detail": "Not on this van" }`.
5. Who-has: vans with `qty > 0` only. VAN-12 harvest board is 0 → omitted.
6. Low stock: `qty < minQty` (strict). `qty === minQty` is green.
7. Inventory $: `sum(qty * unitCost)` computed, rounded to dollar. Seed so Mike is roughly $8k–$9k.
8. Reset: delete all rows in FK-safe order inside a transaction, then `seedDemo()`. Do not restart the process.
9. No authentication.
10. Money fields: store as **Float** in SQLite for this demo (thermostat sell **119**, labor 1.5 * 145 = **217.5**). Do not invent integer cents that break the $119 assertion.

---

## 5. Prisma schema (exact models)

`backend/prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Technician {
  id     String @id // tech-mike
  name   String
  vanId  String @unique
  van    Van    @relation(fields: [vanId], references: [id])
  jobs   Job[]
}

model Van {
  id           String        @id // VAN-12
  technician   Technician?
  stock        VanStock[]
}

model Part {
  id        String     @id // thermostat
  name      String
  unitCost  Float
  sellPrice Float
  stock     VanStock[]
  jobParts  JobPart[]
  waitingOn Job[]      @relation("WaitingPart")
}

model VanStock {
  vanId  String
  partId String
  qty    Int
  minQty Int
  van    Van  @relation(fields: [vanId], references: [id])
  part   Part @relation(fields: [partId], references: [id])
  @@id([vanId, partId])
}

model Site {
  id      String  @id
  name    String
  address String
  assets  Asset[]
  jobs    Job[]
}

model Asset {
  id            String @id
  siteId        String
  label         String
  brand         String
  model         String
  serial        String
  installedYear Int
  site          Site   @relation(fields: [siteId], references: [id])
  jobs          Job[]
}

enum JobStatus {
  open
  waiting_on_part
  complete
}

enum PartsDecision {
  used
  no_parts
}

model Job {
  id              String          @id // WO-19482
  siteId          String
  assetId         String?
  technicianId    String
  vanId           String
  status          JobStatus       @default(open)
  summary         String
  waitingPartId   String?
  waitingEta      String?
  partsDecision   PartsDecision?
  laborHours      Float           @default(1.5)
  laborRate       Float           @default(145)
  afterHours      Boolean         @default(false)
  completedAt     DateTime?
  site            Site            @relation(fields: [siteId], references: [id])
  asset           Asset?          @relation(fields: [assetId], references: [id])
  technician      Technician      @relation(fields: [technicianId], references: [id])
  waitingPart     Part?           @relation("WaitingPart", fields: [waitingPartId], references: [id])
  parts           JobPart[]
}

model JobPart {
  id        Int      @id @default(autoincrement())
  jobId     String
  partId    String
  qty       Int
  sellPrice Float
  createdAt DateTime @default(now())
  job       Job      @relation(fields: [jobId], references: [id], onDelete: Cascade)
  part      Part     @relation(fields: [partId], references: [id])
}
```

`Job` does not FK `vanId` to `Van` (van follows the technician; keeps seed simple). Still store `vanId` on the job and decrement **that** van’s stock.

**Invoice is not a table.** Compute in `src/lib/invoice.ts` from the job + jobParts.

---

## 6. Seed data (exact)

All in `backend/src/seed.ts`. Export `async function seedDemo(prisma: PrismaClient)`. Reset calls deleteMany then this.

### Parts (id, name, unitCost, sellPrice)

| id | name | unitCost | sellPrice |
|---|---|---|---|
| igniter | Igniter | 22 | 48 |
| thermostat | Thermostat | 65 | 119 |
| gas-valve | Gas valve | 94 | 185 |
| relay | Relay | 8 | 22 |
| contactor | Contactor | 18 | 42 |
| gasket-kit | Gasket kit | 14 | 36 |
| harvest-board | Harvest board | 210 | 389 |
| capacitor | Capacitor | 9 | 28 |
| probe | Probe | 31 | 74 |
| fan-motor | Fan motor | 88 | 165 |

Hero part: **thermostat sellPrice 119**. Do not change.

### Techs / vans

- Mike / `tech-mike` / VAN-12  
- John / `tech-john` / VAN-17  
- David / `tech-david` / VAN-21  

### VAN-12 (Mike) — low: igniter, gas-valve only

| part | qty | minQty |
|---|---|---|
| igniter | 3 | 5 |
| thermostat | 8 | 5 |
| gas-valve | 2 | 3 |
| relay | 12 | 5 |
| contactor | 4 | 2 |
| gasket-kit | 2 | 2 |
| harvest-board | 0 | 0 |
| capacitor | 6 | 3 |
| probe | 3 | 2 |
| fan-motor | 1 | 1 |

`harvest-board` minQty **0** so it is “not on this van,” not a third LOW. Who-has still skips qty 0.

### VAN-17 (John) — exactly 1 LOW

Like VAN-12 but: igniter 6/5, gas-valve 4/3, thermostat 5/5, harvest-board 0/0, **probe 1/2** (the one low), others ≥ min.

### VAN-21 (David) — 0 LOW, has harvest board

All qty ≥ minQty, **harvest-board 1 / minQty 1**.

Tune other qtys so computed $ is roughly VAN-12 $8–9k, VAN-17 $5.5–7k, VAN-21 $9–11k.

### Sites / asset

- `site-mcd-4521` McDonald's — Store 4521, 4100 Main St  
- `site-diner-ice` Riverside Diner, 88 Oak Ave  
- `asset-fryer-17` Fryer #17, Frymaster, FPHD350, serial **FP17-88421**, installedYear 2019, on McDonald's  

### Jobs

1. `WO-19482` open, Mike, VAN-12, McDonald's, Fryer #17, `No heat — fryer #17`, laborHours 1.5, afterHours false. **Close demo.**
2. `WO-19490` open, Mike, VAN-12, Riverside Diner, no asset, `Ice machine not harvesting`. **Second trip.** waiting null until marked.
3. `WO-19101` complete, Mike, VAN-12, Fryer #17, `completedAt` `2026-04-18T14:00:00.000Z`, JobPart igniter qty 1. History.
4. `WO-19220` complete, John, VAN-17, Fryer #17, `completedAt` `2026-07-09T11:00:00.000Z`, JobPart probe qty 1. History.

Delete order on reset (respect FKs):

`JobPart → Job → Asset → VanStock → Technician → Van → Part → Site`  
(or `JobPart, Job, Asset, VanStock, Technician, Van, Part, Site` via `deleteMany`). Then seed create in reverse: parts, vans, techs, sites, asset, stock, jobs, jobParts.

---

## 7. API contract

Base `/api`. JSON **camelCase**. Errors `{ "detail": "..." }` with status 400/404.

### Health / reset

`GET /api/health` → `{ ok: true }`  
`POST /api/demo/reset` → `{ ok: true }`  (wipe + seed)

### Office home

`GET /api/office/home`

```json
{
  "shop": "ABC Commercial Kitchen Service",
  "vans": [
    {
      "vanId": "VAN-12",
      "technicianId": "tech-mike",
      "technicianName": "Mike",
      "inventoryValue": 8420,
      "lowStockCount": 2,
      "lowPartNames": ["Igniter", "Gas valve"]
    }
  ]
}
```

`inventoryValue` is computed then `Math.round`. Sort vans VAN-12, VAN-17, VAN-21.

### Van detail

`GET /api/vans/:vanId`

```json
{
  "vanId": "VAN-12",
  "technicianName": "Mike",
  "inventoryValue": 8420,
  "parts": [
    {
      "partId": "igniter",
      "name": "Igniter",
      "qty": 3,
      "minQty": 5,
      "status": "red",
      "sellPrice": 48,
      "unitCost": 22
    }
  ]
}
```

`status` `"red"` iff `qty < minQty` else `"green"`. Sort red first, then name.

### Who has

`GET /api/parts/:partId/who-has`  
→ `{ partId, name, vans: [{ vanId, technicianName, qty }] }` qty > 0 only.

`GET /api/parts` → `[{ partId, name }]` for the picker.

### Jobs

`GET /api/jobs` → `[{ id, status, summary, siteName, technicianName, vanId, assetLabel }]`

`GET /api/jobs/:jobId`

```ts
{
  id: string
  status: "open" | "waiting_on_part" | "complete"
  summary: string
  siteName: string
  siteAddress: string
  technicianId: string
  technicianName: string
  vanId: string
  asset: null | { id, label, brand, model, serial, installedYear }
  history: { jobId, completedAt, summary, parts: string[] }[] // same asset, exclude self, newest first
  partsUsed: { partId, name, qty, sellPrice }[]
  partsDecision: "used" | "no_parts" | null
  waitingPartId: string | null
  waitingPartName: string | null
  waitingEta: string | null
  laborHours: number
  laborRate: number
  afterHours: boolean
  canComplete: boolean // partsDecision is used | no_parts
}
```

WO-19482 history **shall** include WO-19101 and WO-19220.

### Use part

`POST /api/jobs/:jobId/use-part`  
body `{ partId: "thermostat", qty?: 1 }` default qty 1.

Inside `$transaction`:

- create JobPart with `sellPrice` copied from Part  
- decrement VanStock for `job.vanId`  
- set `partsDecision = used`  
- **do not** auto-complete  

400: qty < 1, not on van / qty 0, job complete. 404: job/part.  
Return the same shape as GET job.

### No parts / complete / waiting

`POST /api/jobs/:jobId/no-parts` → `partsDecision = no_parts`. 400 if complete.  
`POST /api/jobs/:jobId/complete` → 400 if `partsDecision` null; else `status = complete`, `completedAt = now`.  
`POST /api/jobs/:jobId/waiting-on-part` body `{ partId: "harvest-board", eta: "Tomorrow morning" }` → `status = waiting_on_part`. 400 if complete.

`PATCH /api/jobs/:jobId` body `{ afterHours?: boolean }` for S5 toggle.

### Invoice draft

`GET /api/jobs/:jobId/invoice`

```json
{
  "jobId": "WO-19482",
  "customer": "McDonald's — Store 4521",
  "status": "draft",
  "lines": [
    { "kind": "labor", "description": "Labor 1.5 hr", "amount": 217.5 },
    { "kind": "part", "description": "Thermostat × 1", "amount": 119 }
  ],
  "total": 336.5,
  "paperContrast": {
    "lines": [
      { "kind": "labor", "description": "Labor (from memory, Friday)", "amount": 217.5 }
    ],
    "note": "Parts line blank. Invoice: Friday pile."
  }
}
```

If `afterHours`, labor description starts with `After-hours labor`.

`POST /api/jobs/:jobId/invoice/send-qb`  
→ `{ ok: true, message: "Draft — send in QuickBooks" }` no side effects.

---

## 8. Frontend screens

**Visual system — Tailwind + shop tokens**

In `src/index.css` define CSS variables and wire them into Tailwind theme (`@theme` in v4, or `tailwind.config` in v3). shadcn `--primary` **shall** be rust, `--background` cream, `--foreground` ink. Do not ship the default shadcn dark-zinc look.

```css
--navy: #12243A;
--navy-2: #1B3A57;
--cream: #F6F1E8;
--sand: #EBE4D6;
--ink: #1C1C1C;
--muted: #5A6773;
--rust: #C44E24;
--gold: #D4A03C;
--green: #2F6F4E;
--white: #FFFFFF;
--red: #B42318;
```

Page `bg-[var(--cream)]`, header `bg-[var(--navy)] text-white`, primary buttons rust, LOW badge rust/red, OK badge green. Font `ui-sans-serif, system-ui, Segoe UI, Helvetica, Arial`. No Google fonts (offline-friendly).

Use Tailwind for spacing/layout. Use shadcn `Button`, `Card`, `Badge`, `Sheet` (used-a-part picker), `Select` (who-has), `Toaster`. Phone frame on S4 can be a Tailwind-styled `div` (~390×844, rounded-[2rem], shadow, navy bezel) — no extra library.

**Header:** `ABC Kitchen Service` · toggle **Office | Mike’s phone** · `Who has this part` · `Reset demo`  
Reset: `confirm("Reset demo to start of meeting?")` → POST reset → `/`.

| Path | Page | Surface |
|---|---|---|
| `/` | OfficeHome | S1 |
| `/vans/:vanId` | VanDetail | S2 |
| `/jobs/:jobId` | JobDetail | S3 |
| `/tech` | TechClose | S4 phone frame, always WO-19482 |
| `/jobs/:jobId/invoice` | InvoiceDraft | S5 |
| `/who-has` | WhoHas | S6 default harvest-board |
| `/end` | ClosingQuestion | Beat 7 |

Mike’s phone → `/tech`. Office → `/`.

### S1 Office home

Title `Today`. Subtitle `3 vans. The numbers are only true if the techs tap.`  
Cards: name, van id, `$X,XXX`, `N low`. Click → van.  
**Open jobs** WO-19482, WO-19490.

### S2 Van detail

`VAN-12 · Mike`. Rows name, qty, min, pill `LOW`/`OK`. Igniter + Gas valve start LOW. Thermostat OK.

### S3 Job + asset

WO-19482: customer, address, tech, van.  
Asset: Fryer #17, Frymaster FPHD350, serial FP17-88421, 2019. CSS “data plate,” no CDN image.  
Previous visits: WO-19101 igniter, WO-19220 probe.  
Parts on this job (empty until use).  
Buttons: `Open invoice draft` `Mike’s phone for this job`  
WO-19490: banner `Likely part: Harvest board` + `Who has this part` + `Mark waiting on part`.

### S4 Tech close (phone frame 390×844)

No office nav inside the phone.  
`McDonald's — Store 4521` / `Fryer #17` / `WO-19482`  
**Used a part** · **No parts**  
Complete disabled until decision: `Answer parts first.`  
Used a part → VAN-12 list. Harvest board qty 0 disabled `Not on van`. Thermostat enabled, qty 1.  
After use: `Thermostat on the job`, Complete on. Complete → toast + `Show office the invoice`.

### S5 Invoice draft

Lines + total. Toggle `If this were paper` uses `paperContrast`.  
`Draft — send in QuickBooks` toasts API message. After-hours checkbox PATCHes job.

### S6 Who has

Dropdown default Harvest board. Result: VAN-21 David qty 1. Mike absent.  
Button `Mark waiting on part — Tomorrow morning` when relevant.

### End

`If we could remove one annoying admin process from your shop tomorrow — what would you pick?`  
No extra product chrome.

Every visible button works. No grey Dispatch.

`types.ts` must match camelCase API. After mutations, refetch on navigation (no stale van qty).

---

## 9. Build order (finish each phase before the next)

### Phase A — Backend skeleton

- `backend/package.json` deps: `express cors dotenv @prisma/client`  
  devDeps: `typescript tsx prisma vitest supertest @types/express @types/cors @types/supertest`
- `src/app.ts` + `GET /api/health`
- `prisma/schema.prisma` as §5
- `npx prisma generate && npx prisma db push`

### Phase B — Seed + reset

- `seedDemo()`  
- `POST /api/demo/reset`  
- `GET /api/office/home` → 3 vans, Mike `lowStockCount === 2`

### Phase C — Read APIs

- vans, jobs, who-has harvest-board → only VAN-21  
- WO-19482 history length 2

### Phase D — Writes + chain

- use-part thermostat: qty 8→7, invoice total 336.5, lowStock still 2  
- complete without decision → 400  
- reset, no-parts, complete → labor-only invoice  
- All writes that change stock+job in `prisma.$transaction([...])`

### Phase E — Backend tests green

`cd backend && npm test`  
**Do not start frontend until this is green.**

### Phase F — Frontend shell

Vite + **Tailwind** (+ shadcn init if used), proxy, Header, routes, `api.ts`. Confirm cream background + rust button before building all six pages.

### Phase G — S1–S6 + end

Wire buttons. Refetch after use-part.

### Phase H — E2E + README

Playwright beats 1–6. README: run, test, 8-min script.

**Stop.** No 7th product module.

---

## 10. Testing plan

### 10.1 Backend (`backend/tests`)

Vitest. `setup.ts`:

- `process.env.DATABASE_URL = "file:./test.db"`
- Before all: `prisma db push` (or `execSync("npx prisma db push")`)
- Before each: `await seedDemo` after wipe (same as reset)
- Use `import { app } from "../src/app"` with **supertest** — do not listen on 8000 in tests

| File | Cases |
|---|---|
| `seed.test.ts` | 3 vans; Mike lowStockCount 2 names Igniter + Gas valve; VAN-12 thermostat qty 8 minQty 5; who-has harvest-board only VAN-21; WO-19482 serial FP17-88421; history 2 |
| `use-part.test.ts` | POST thermostat → qty 7; partsUsed sellPrice 119; invoice part 119 + labor 217.5 total 336.5; second use qty 6; harvest-board on VAN-12 → 400 |
| `close-gate.test.ts` | complete fresh → 400; no-parts then complete 200; invoice no part lines |
| `who-has.test.ts` | harvest-board → VAN-21 qty 1; igniter includes VAN-12 |
| `reset.test.ts` | use thermostat; reset; qty 8; job open; no jobParts on WO-19482 |

`package.json`: `"test": "vitest run"`

**Backend done when `npm test` is green.**

### 10.2 E2E (`e2e/tests/demo-script.spec.ts`)

README:

```bash
# t1: cd backend && npm run dev
# t2: cd frontend && npm run dev
cd e2e && npx playwright test
```

Steps:

1. POST `/api/demo/reset` or click Reset  
2. `/` Mike VAN-12 `2 low`  
3. VAN-12 Igniter LOW, Thermostat OK qty 8  
4. WO-19482 Fryer #17 serial, previous Igniter  
5. `/tech` Complete disabled  
6. Used a part → Thermostat → confirm  
7. Complete  
8. VAN-12 thermostat **7**  
9. Invoice shows Thermostat **119**  
10. `/who-has` harvest board David VAN-21, not Mike  
11. Reset → thermostat 8  

Steps 5–7 must be real UI.

### 10.3 Manual (README checklist)

- [ ] Beats 1–7 in one browser  
- [ ] One thermostat updates van, job, invoice  
- [ ] Who-has harvest board = VAN-21  
- [ ] Complete blocked until used/no parts  
- [ ] Reset < 2s  
- [ ] Phone frame ~390px  
- [ ] Practiced twice in 8 minutes  

### 10.4 Do not test

Load, security, a11y audits, visual regression, native apps.

---

## 11. Explicit bans

Do not add:

- Login, JWT  
- Dispatch, maps, GPS  
- QuickBooks OAuth  
- Parts Town / 12,000-SKU search  
- Warranty / cores  
- Receiving, POs, transfers  
- Greyed nav: AI, CRM, Payroll, Dispatch  
- Docker / Postgres required to demo  
- Python  
- MUI / Chakra (Tailwind + shadcn only)  
- Extra “for later” models  
- README novels  

If stuck, cut polish, not the chain.

---

## 12. Definition of done (stop)

1. `cd backend && npm test` pass  
2. Frontend `:5173` shows 3 vans  
3. Thermostat use updates van + job + invoice  
4. Who-has harvest-board is VAN-21 only  
5. Reset restores seed  
6. README: two terminals + tests + talk track  
7. No nav for unbuilt modules  
8. Shop English  

Then **stop coding**.

---

## 13. First message to the coding agent

> Implement `/home/user/demo` exactly as specified in `/home/user/AGENT_BUILD_PLAN.md`. Read `/home/user/SRS-demo.md` for product intent. Backend: Express + TypeScript + Prisma + SQLite. Frontend: React + Vite + Tailwind; shadcn/ui allowed. Do not use Python, Postgres, MUI, or Chakra. Do not add features. Work Phase A → H. After Phase E, `npm test` in backend must be green before any frontend. When §12 is met, stop and summarize how to run the demo script.

---

## 14. 8-minute talk track (put in README)

1. Home: “Nobody knows if these van numbers are true.”  
2. VAN-12: “Spreadsheet would be last month. Watch this move.”  
3. WO-19482: “Mike shouldn’t call you to ask what this fryer ate.”  
4. Phone: “$119 thermostat. Three taps. That’s the line that dies at 8pm.”  
5. Back to office: “Part → work order → invoice → van. That chain is the product.”  
6. Who has harvest board: “You almost sent Mike because he was closest.”  
7. `/end`: ask the question. Stop talking.
