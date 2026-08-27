# Software requirements — demo

**Product:** Parts-to-invoice for commercial equipment service  
**Document:** Demo SRS v0.1  
**Date:** 26 August 2026  
**Status:** Build-from-this. Not a production contract. Not a per-customer system spec.

This spec is for a **showcase demo**: enough product to prove we understand the shop, not enough product to run the shop.

---

## 1. What this document is

A requirements file for a **clickable demo** you can put in front of a service-company owner in a first or second meeting.

It is **not**:

- a production system spec
- a promise to build a full custom platform per shop
- an inventory ERP, dispatch board, or QuickBooks replacement

After the demo, feedback updates **this product’s** SRS (v1). It does not start a new snowflake codebase for each yes.

---

## 2. Approach — and the fence

**The approach is right** if it means:

1. Do not build the full system first.
2. Show the painful Tuesday in *their* language (vans, fryers, work orders, invoices).
3. Listen. Write down what they argue with.
4. Only then extend **one** base SRS and **one** codebase.

**The approach is wrong** if it means:

> Demo → each shop gets a tailored “full system.”

That is how you get five incompatible builds, no product, and a tired agency. The demo exists to **validate the wedge**, not to take orders for dispatch, GPS, payroll, and a customer portal.

**Fence (non-negotiable):**

- Demo scope is frozen below. New ideas go on a parking lot, not into the build this week.
- After a showing, you may change **labels, seed data, and one flow** if three owners say the same thing.
- You may not add a module because one owner asked once.
- “Full system” after feedback = productionizing **this** wedge (offline, real jobs, real vans), not an FSM.

If a shop needs a unique operating system, that is a separate paid build with a separate document. It is not the next version of this demo.

---

## 3. Purpose of the demo

When the owner (or service manager) sits through 8 minutes, they should think:

1. “That’s our Friday.”
2. “That’s the $70 part that never hits the invoice.”
3. “That’s the second trip.”
4. “I would let three vans try this.”

They should **not** think: “Nice software company. How long to replace Davisware?”

**Success of a showing (qualitative):**

- They interrupt to tell a story (“that’s Mike, he never writes the capacitor”).
- They ask what it would take to try it — not for a feature list.
- They do **not** ask you to add scheduling in the same breath without you parking it.

**Failure of a showing:**

- They say “we already have that in our system” and you have no next sentence.
- They are impressed by UI chrome and cannot name which pain it kills.
- You spent the meeting explaining modules.

---

## 4. Crucial pains this demo must make visible

Only these. If a screen does not serve one of them, it is out.

| # | Pain | What the demo must make them feel |
|---|---|---|
| P1 | Parts used, never billed | The part is on the machine and **not** on the invoice — then one tap fixes it |
| P2 | Van is a black box | Office cannot see van 12; then they can |
| P3 | Second trip / closest empty van | Dispatcher would have sent the wrong tech; “who has this part?” would have saved it |
| P4 | Invoice born late and incomplete | Ticket-in-the-van vs draft-at-close |
| P5 | No history on the fryer | Repeat asset, last parts, serial/photo |

**Explicitly not in the demo:** warranty portals, core accounting, QuickBooks sync, cycle counts of 2,000 SKUs, dispatch routing, Parts Town catalog, PO hold rules, compliance packets, AI.

Those can appear as a **single sentence on a “not this” slide**, not as screens.

---

## 5. Users in the demo

Two hats. You will play both. The owner will recognize both.

| Role | What they do in the 8 minutes |
|---|---|
| Office | Looks at vans, low stock, who has a part, invoice draft |
| Technician (Mike) | On a fryer job, uses a part (or has no part), closes the job |

No login theater. No admin settings. Start on the office screen.

---

## 6. In scope / out of scope

### In scope (demo)

- Seeded shop: 3 techs, 3 vans, ~20 parts, 1 restaurant site, 1 fryer asset, a handful of jobs
- Office home: vans, $ on truck (illustrative), low-stock flags
- Van detail: par list, qty, min, red/green
- Who has SKU X
- Job detail: customer, asset (model/serial/photo), last repairs/parts
- Tech job close: **Used a part** / **No parts**
- Pick from **this van’s list** (not a 12,000-SKU search as the home action)
- Use → van qty drops, job gets the part, invoice draft gets the line, low stock can flip
- Waiting-on-part: job stays open, SKU + “order / ETA” dummy
- Invoice draft screen: labor placeholder + parts + after-hours flag (seeded or from a toggle)
- One “before / after” contrast: the same job with a blank ticket vs a complete draft

### Out of scope (demo)

- Real authentication, multi-shop, permissions
- Real QuickBooks / Parts Town / Davisware APIs
- True offline sync / conflict engine (a “offline saved” badge is enough if cheap)
- Barcode hardware (a tap that *simulates* a scan is enough)
- Purchasing, POs, receiving from vendors
- Warranty claim filing
- Dispatch board, maps, GPS
- Notifications, SMS, email
- Reports beyond what’s on the home screen
- Editable settings, user management
- Native mobile store apps (phone-sized web in a browser is enough to *show* tech flow)

---

## 7. The 8-minute demo script (this is the spec)

The demo **shall** be runnable as this story, in this order, without you apologizing for missing screens. Seed data **shall** match the names below so you can practice it cold.

**Setting:** ABC Commercial Kitchen Service. Tech **Mike**, van **VAN-12**. Customer **McDonald’s — Store 4521**. Asset **Fryer #17**, Frymaster, serial seeded.

### Beat 1 — “This is your Tuesday” (office, 60s)

Show office home:

- Mike / VAN-12 / ~$8,420 / 6 low
- John / VAN-17 / …
- David / VAN-21 / …

Say: *Nobody in the office actually knows if these numbers are true. That’s the problem.*

### Beat 2 — Black box (van, 60s)

Open VAN-12.

- Igniter 3 / min 5 → red
- Thermostat 8 / min 5 → green
- Valve 2 / min 3 → red
- Relay 12 / min 5 → green

Say: *If this were a spreadsheet, it would be last month. Watch it move in a minute.*

### Beat 3 — History on the fryer (job, 60s)

Open job **WO-19482** — McDonald’s, Fryer #17.

Show: model, serial, installed year, last two visits, last parts (e.g. igniter 4 months ago).

Say: *Mike shouldn’t have to call you to ask what this fryer ate last time.*

### Beat 4 — The leak (tech, 90s)

Switch to **tech view** for the same job (phone width).

- Job cannot show as Complete with no answer
- Tap **Used a part** → list is VAN-12’s parts, not a catalog
- Tap **Thermostat** (qty 1)
- Optional: 1-tap “scan” animation is fine

Say: *This is the $70 line that usually dies in a hot kitchen. Three taps, then he can leave.*

### Beat 5 — The chain (office, 90s)

Flip back to office. Same job, same van, invoice.

**Shall happen without a page refresh if possible, or one refresh is acceptable for demo:**

- VAN-12 thermostat 8 → 7
- Job WO-19482 now lists thermostat
- Invoice draft shows thermostat sell price + labor
- If qty hit min, low-stock count on home updates

Say: *Part used → work order → invoice → van. That chain is the product. Not a dashboard.*

### Beat 6 — Second trip (60s)

Show a second job: **WO-19490** ice machine, needs harvest board.

- VAN-12 does not have it
- **Who has harvest board?** → VAN-21 David, qty 1
- Alternate ending: Mark WO-19490 **Waiting on part** (harvest board, ETA tomorrow)

Say: *You almost sent Mike because he was closest. That’s the callback and the Google review.*

### Beat 7 — Shut up (60s)

One line on screen:

> If we could remove one annoying admin process tomorrow, what would you pick?

Do not demo anything else. Let them talk.

---

## 8. Functional requirements (demo only)

Priority: all of these are **must** for the showing. There is no P2 in a demo this small.

### Office

D1. The demo shall open on an office home listing 3 technicians, van ID, illustrative inventory $, and low-stock count.  
D2. Clicking a tech/van shall open that van’s part list with qty, min, and red/green vs min.  
D3. Office shall open a job and see customer, site, WO #, assigned tech/van, asset identity, and prior parts/visits (seeded).  
D4. Office shall see an invoice draft for a completed job with labor line and part lines.  
D5. Office shall query or tap **Who has [SKU]** and see vans with qty > 0.  
D6. Office shall see a job in status **Waiting on part** with SKU and ETA (seeded or created in beat 6).

### Tech

D7. Tech view shall present **one open job** clearly (WO-19482) on a phone-width layout.  
D8. Complete shall be blocked until **Used a part** or **No parts**.  
D9. **Used a part** shall offer the assigned van’s list first (the 8–12 seeded parts). Qty defaults to 1.  
D10. Confirming a use shall (a) add the part to the job, (b) decrement van qty, (c) add a line to the invoice draft, (d) update low-stock if qty < min.  
D11. **No parts** shall allow complete; invoice draft shall have no part lines.  
D12. Tech shall not be shown warehouse management, reports, or settings.

### Chain integrity

D13. A single use event is the source of the job line, the invoice line, and the van decrement. Dummy independent numbers that don’t match are a demo fail.  
D14. After beat 4, beat 5 shall show the **same** SKU, qty, and job number in all three places.

### Contrast (optional but high value)

D15. A simple toggle or second tab **“If this were paper”** may show the same job with blank parts, no van change, and “invoice: Friday pile.” One screen. No extra product.

### Explicit shall-nots

D16. The demo shall not require a real backend account the presenter can forget the password to. Local/demo data is required.  
D17. The demo shall not include a nav item for modules that don’t exist (no greyed “Warranty,” “Dispatch,” “AI”). Empty promises train the wrong meeting.  
D18. The demo shall not replace or mock a full QuickBooks UI. “Draft — send in QuickBooks” as a button that does nothing except a toast is enough.  
D19. The demo shall not let the presenter get lost: a **Reset demo** control is required.

---

## 9. Screens (inventory)

Keep to **six surfaces**. If you need a seventh, you are overbuilding.

| # | Surface | Purpose |
|---|---|---|
| S1 | Office home | P2 — vans / low stock |
| S2 | Van detail | P2 — par list red/green |
| S3 | Job + asset | P5 — fryer history |
| S4 | Tech close | P1 — used / no parts |
| S5 | Invoice draft | P4 — born at close |
| S6 | Who has / waiting | P3 — second trip |

Navigation: office can reach S1–S3, S5, S6. Tech is S4 (and read-only S3 on that job). A header switch **Office | Mike’s phone** is allowed so you don’t fake two devices.

---

## 10. Seed data (shall match the script)

**Shop:** ABC Commercial Kitchen Service  

**Techs / vans**

| Tech | Van | $ (display) | Low SKUs at start |
|---|---|---|---|
| Mike | VAN-12 | 8,420 | 2 (igniter, valve) |
| John | VAN-17 | 6,120 | 1 |
| David | VAN-21 | 9,870 | 0 |

**VAN-12 parts (minimum)**

| Part | Qty | Min | Notes |
|---|---|---|---|
| Igniter | 3 | 5 | red |
| Thermostat | 8 | 5 | the part Mike will use |
| Gas valve | 2 | 3 | red |
| Relay | 12 | 5 | |
| Contactor | 4 | 2 | |
| Gasket kit | 2 | 2 | |
| Harvest board | 0 | 1 | Mike does **not** have it |

**VAN-21:** harvest board qty 1 (so who-has works).

**Asset:** Fryer #17, Frymaster (model seeded), serial seeded, last visit 4 months ago, last part igniter.

**Jobs**

- WO-19482 — McDonald’s Store 4521 — Fryer #17 — assigned Mike / VAN-12 — status open (the close demo)
- WO-19490 — ice machine — needs harvest board — the second-trip demo
- 2–3 completed past jobs on Fryer #17 for history

**Prices:** thermostat sell ~$90–$130 so the invoice line is viscerally “that would have been eaten.” Don’t use $2 parts for the hero flow.

Reset demo shall restore all of the above.

---

## 11. Non-functional (demo)

N1. The happy path (beats 1–6) shall be completable in ≤8 minutes including talking.  
N2. Reset to seed in one click, <2 seconds.  
N3. Shall run in a laptop browser without a presenter-only setup ritual (no Docker speech in the meeting).  
N4. Tech surface shall be usable at ~390px width (phone frame on the laptop is fine).  
N5. No dead clicks on the six surfaces. If it looks like a button, it works or it isn’t there.  
N6. Copy is shop English: Used a part, No parts, Waiting on part, Who has this part. No “consume inventory against WO.”  
N7. Looks finished enough that the owner doesn’t think they’re looking at a wireframe. Seeded names, not “Lorem.”  
N8. Shall work without internet during the meeting if possible (local data). A flaky Wi-Fi should not kill the showing.

Production-grade security, uptime, sync, and accessibility are **out** of this SRS. They belong in the post-feedback production SRS.

---

## 12. What you will say if they ask for more

| They say | You say | You do **not** |
|---|---|---|
| “Can it dispatch?” | “Not this. If dispatch is the #1 pain, we’re in the wrong demo.” | Sketch a board |
| “Does it sync QuickBooks?” | “That’s the next slice after three vans actually close jobs this way.” | Promise a date |
| “We need warranty claims.” | “We’d flag core/warranty on the same use tap. Filing the portal is still your parts person. If that’s the #1 leak, it goes into v1 after this.” | Add a portal mock |
| “Can you customize it for us?” | “We’ll change this product with what we hear. We won’t fork a custom system until a paid pilot says the wedge is wrong.” | Start a SOW in the room |

Write every request on a **parking lot**. After 5 showings, count votes. That count, not the loudest owner, extends the SRS.

---

## 13. How this demo SRS becomes the real SRS

After 5–15 showings, open a **production SRS v1** that starts from this file and adds **only**:

1. What ≥3 shops asked for in the same words  
2. What was required for a 3-van paid pilot: real jobs, real vans, offline, users, export to QuickBooks or CSV  
3. The kill metric: % of jobs with same-day parts/no-parts

Production v1 still **shall not** absorb dispatch, catalog, or OEM portals unless the vote is overwhelming **and** you are willing to change businesses.

Traceability: every production requirement shall map to P1–P5 above or to a new pain that beat those in interviews. If it maps to nothing, it doesn’t go in.

---

## 14. Acceptance — demo is done when

- [ ] Beats 1–7 run without the presenter opening another app  
- [ ] D10/D13: one thermostat use updates van, job, and invoice together  
- [ ] Who-has harvest board returns VAN-21, not VAN-12  
- [ ] Close is blocked without used / no parts  
- [ ] Reset works  
- [ ] Phone-width tech view  
- [ ] You have practiced it twice out loud in 8 minutes  
- [ ] Parking-lot sheet printed or one notes doc ready

If you are still adding a seventh screen, the demo is not done. Cut.

---

## 15. Open choices (do not block the build)

These do not change requirements. Pick the fastest.

- Web app with local state vs. a design-tool prototype. Prefer a real clickable app so van qty actually moves. A Figma that *fakes* the chain is weaker for D13.  
- “Scan” is a button. Real camera optional.  
- Header Office | Phone switch vs two URLs. Either is fine.

---

## 16. One-sentence spec

**Build six screens that run the chain *part used → job → invoice → van*, plus who-has and fryer history, on seeded ABC Kitchen data, resettable in one click, in eight minutes, in shop English.**

Anything else is the next document.
