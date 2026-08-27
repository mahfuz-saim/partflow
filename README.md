# PartFlow — demo

**Parts-to-invoice for commercial kitchen service.** A clickable demo of the chain *part used → job → invoice → van* for ABC Commercial Kitchen Service.

> Built frozen: no extra modules, no login, no QuickBooks API. Six screens. One-click reset. Resets in &lt; 2 s. Talks in shop English.

---

## Layout

```
backend/   # Express + TypeScript + Prisma + SQLite
frontend/  # React + Vite + Tailwind
e2e/       # Playwright demo script
```

---

## Run it (two terminals)

### Terminal 1 — API (port 8000)

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npx tsx src/seed.ts          # first time only
npm run dev                  # tsx watch src/index.ts → :8000
```

### Terminal 2 — UI (port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open <http://127.0.0.1:5173>. Vite proxies `/api` to the backend.

---

## Tests

### Backend (vitest)

```bash
cd backend
npm test
```

12 tests across seed, use-part, who-has, close-gate, reset.

### E2E (playwright)

In two terminals, start the API and the UI (above), then:

```bash
cd e2e
npm install
npx playwright install chromium
npx playwright test
```

---

## Eight-minute talk track

1. **Home** (`/`) — *"Nobody knows if these van numbers are true."*
2. **VAN-12** (`/vans/VAN-12`) — *"Spreadsheet would be last month. Watch this move."*
3. **WO-19482** (`/jobs/WO-19482`) — *"Mike shouldn't call you to ask what this fryer ate."*
4. **Phone** (`/tech`) — *"$119 thermostat. Three taps. That's the line that dies at 8 pm."*
5. **Back to office** — flip van / job / invoice after the tap. *"Part → work order → invoice → van. That chain is the product."*
6. **Who has harvest board** (`/who-has`) — *"You almost sent Mike because he was closest."*
7. **End** (`/end`) — ask the question. Stop talking.

---

## Reset

**Header → Reset demo** OR `POST /api/demo/reset`. Wipes the SQLite DB and re-seeds. &lt; 2 s.

---

## Stack

- Backend: Node 20+, Express 4, TypeScript 5, Prisma 5, SQLite
- Frontend: React 18, Vite 5, TypeScript, React Router 6, Tailwind 3, Sonner
- Tests: Vitest + Supertest, Playwright

---

## Fence (per the SRS)

No login, no dispatch, no QuickBooks sync, no warranty portal. Off-menu modules are **not** in the nav.
