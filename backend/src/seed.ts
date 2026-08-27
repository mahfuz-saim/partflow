import { PrismaClient } from "@prisma/client";

export async function seedDemo(prisma: PrismaClient) {
  // Wipe in FK-safe order
  await prisma.jobPart.deleteMany();
  await prisma.job.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.vanStock.deleteMany();
  await prisma.technician.deleteMany();
  await prisma.van.deleteMany();
  await prisma.part.deleteMany();
  await prisma.site.deleteMany();

  // Parts
  const parts = [
    { id: "igniter",        name: "Igniter",        unitCost: 22,  sellPrice: 48  },
    { id: "thermostat",     name: "Thermostat",     unitCost: 65,  sellPrice: 119 },
    { id: "gas-valve",      name: "Gas valve",      unitCost: 94,  sellPrice: 185 },
    { id: "relay",          name: "Relay",          unitCost: 8,   sellPrice: 22  },
    { id: "contactor",      name: "Contactor",      unitCost: 18,  sellPrice: 42  },
    { id: "gasket-kit",     name: "Gasket kit",     unitCost: 14,  sellPrice: 36  },
    { id: "harvest-board",  name: "Harvest board",  unitCost: 210, sellPrice: 389 },
    { id: "capacitor",      name: "Capacitor",      unitCost: 9,   sellPrice: 28  },
    { id: "probe",          name: "Probe",          unitCost: 31,  sellPrice: 74  },
    { id: "fan-motor",      name: "Fan motor",      unitCost: 88,  sellPrice: 165 }
  ];
  for (const p of parts) {
    await prisma.part.create({ data: p });
  }

  // Vans
  for (const vanId of ["VAN-12", "VAN-17", "VAN-21"]) {
    await prisma.van.create({ data: { id: vanId } });
  }

  // Technicians
  await prisma.technician.createMany({
    data: [
      { id: "tech-mike",  name: "Mike",  vanId: "VAN-12" },
      { id: "tech-john",  name: "John",  vanId: "VAN-17" },
      { id: "tech-david", name: "David", vanId: "VAN-21" }
    ]
  });

  // Sites
  await prisma.site.createMany({
    data: [
      { id: "site-mcd-4521", name: "McDonald's — Store 4521", address: "4100 Main St" },
      { id: "site-diner-ice", name: "Riverside Diner", address: "88 Oak Ave" }
    ]
  });

  // Asset
  await prisma.asset.create({
    data: {
      id: "asset-fryer-17",
      siteId: "site-mcd-4521",
      label: "Fryer #17",
      brand: "Frymaster",
      model: "FPHD350",
      serial: "FP17-88421",
      installedYear: 2019
    }
  });

  // VAN-12 (Mike) — tuned to ~$8,420; only Igniter & Gas valve are LOW;
// thermostat stays at qty 8 / min 5 (test asserts qty 8; demo decrements to 7)
  const van12Stock = [
    { partId: "igniter",        qty: 3,  minQty: 5 },
    { partId: "thermostat",     qty: 8,  minQty: 5 },
    { partId: "gas-valve",      qty: 2,  minQty: 3 },
    { partId: "relay",          qty: 80, minQty: 10 },
    { partId: "contactor",      qty: 96, minQty: 4 },
    { partId: "gasket-kit",     qty: 40, minQty: 4 },
    { partId: "harvest-board",  qty: 0,  minQty: 0 },
    { partId: "capacitor",      qty: 128, minQty: 6 },
    { partId: "probe",          qty: 60, minQty: 4 },
    { partId: "fan-motor",      qty: 32, minQty: 2 }
  ];
  for (const s of van12Stock) {
    await prisma.vanStock.create({ data: { vanId: "VAN-12", ...s } });
  }

  // VAN-17 (John) — tuned to ~$5.5–7k; only Probe is LOW
  const van17Stock = [
    { partId: "igniter",        qty: 50, minQty: 10 },
    { partId: "thermostat",     qty: 44, minQty: 10 },
    { partId: "gas-valve",      qty: 28, minQty: 8 },
    { partId: "relay",          qty: 100, minQty: 10 },
    { partId: "contactor",      qty: 60, minQty: 4 },
    { partId: "gasket-kit",     qty: 30, minQty: 4 },
    { partId: "harvest-board",  qty: 0,  minQty: 0 },
    { partId: "capacitor",      qty: 70, minQty: 6 },
    { partId: "probe",          qty: 1,  minQty: 2 },
    { partId: "fan-motor",      qty: 18, minQty: 2 }
  ];
  for (const s of van17Stock) {
    await prisma.vanStock.create({ data: { vanId: "VAN-17", ...s } });
  }

  // VAN-21 (David) — tuned to ~$9–11k; 0 LOW; has harvest board
  const van21Stock = [
    { partId: "igniter",        qty: 70,  minQty: 10 },
    { partId: "thermostat",     qty: 95,  minQty: 10 },
    { partId: "gas-valve",      qty: 44,  minQty: 8 },
    { partId: "relay",          qty: 140, minQty: 10 },
    { partId: "contactor",      qty: 90,  minQty: 4 },
    { partId: "gasket-kit",     qty: 48,  minQty: 4 },
    { partId: "harvest-board",  qty: 1,   minQty: 1 },
    { partId: "capacitor",      qty: 110, minQty: 6 },
    { partId: "probe",          qty: 44,  minQty: 4 },
    { partId: "fan-motor",      qty: 26,  minQty: 2 }
  ];
  for (const s of van21Stock) {
    await prisma.vanStock.create({ data: { vanId: "VAN-21", ...s } });
  }

  // Jobs
  // 1) WO-19482 open (close demo)
  await prisma.job.create({
    data: {
      id: "WO-19482",
      siteId: "site-mcd-4521",
      assetId: "asset-fryer-17",
      technicianId: "tech-mike",
      vanId: "VAN-12",
      status: "open",
      summary: "No heat — fryer #17",
      laborHours: 1.5,
      laborRate: 145,
      afterHours: false
    }
  });

  // 2) WO-19490 open (second trip)
  await prisma.job.create({
    data: {
      id: "WO-19490",
      siteId: "site-diner-ice",
      assetId: null,
      technicianId: "tech-mike",
      vanId: "VAN-12",
      status: "open",
      summary: "Ice machine not harvesting",
      laborHours: 1.5,
      laborRate: 145,
      afterHours: false
    }
  });

  // 3) WO-19101 complete (history on fryer 17)
  await prisma.job.create({
    data: {
      id: "WO-19101",
      siteId: "site-mcd-4521",
      assetId: "asset-fryer-17",
      technicianId: "tech-mike",
      vanId: "VAN-12",
      status: "complete",
      summary: "Fryer #17 intermittent ignition",
      laborHours: 1.0,
      laborRate: 145,
      afterHours: false,
      partsDecision: "used",
      completedAt: new Date("2026-04-18T14:00:00.000Z")
    }
  });
  await prisma.jobPart.create({
    data: { jobId: "WO-19101", partId: "igniter", qty: 1, sellPrice: 48 }
  });

  // 4) WO-19220 complete (history on fryer 17)
  await prisma.job.create({
    data: {
      id: "WO-19220",
      siteId: "site-mcd-4521",
      assetId: "asset-fryer-17",
      technicianId: "tech-john",
      vanId: "VAN-17",
      status: "complete",
      summary: "Fryer #17 gas valve replacement",
      laborHours: 2.0,
      laborRate: 145,
      afterHours: false,
      partsDecision: "used",
      completedAt: new Date("2026-07-09T11:00:00.000Z")
    }
  });
  await prisma.jobPart.create({
    data: { jobId: "WO-19220", partId: "probe", qty: 1, sellPrice: 74 }
  });
}

// Run if invoked directly
if (require.main === module) {
  (async () => {
    const { PrismaClient } = await import("@prisma/client");
    const prisma = new PrismaClient();
    await seedDemo(prisma);
    await prisma.$disconnect();
    console.log("Seed complete.");
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
