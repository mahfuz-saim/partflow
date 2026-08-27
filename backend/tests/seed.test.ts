import { describe, expect, it } from "vitest";
import request from "supertest";
import createApp from "../src/app";
import prisma from "../src/prisma";

const app = createApp();

describe("seed", () => {
  it("3 vans; Mike lowStockCount 2 with Igniter + Gas valve; thermostat qty 8", async () => {
    const res = await request(app).get("/api/office/home").expect(200);
    expect(res.body.vans).toHaveLength(3);

    const mike = res.body.vans.find((v: any) => v.vanId === "VAN-12");
    expect(mike.technicianName).toBe("Mike");
    expect(mike.lowStockCount).toBe(2);
    expect(mike.lowPartNames.sort()).toEqual(["Gas valve", "Igniter"]);

    const stock = await prisma.vanStock.findUnique({
      where: { vanId_partId: { vanId: "VAN-12", partId: "thermostat" } }
    });
    expect(stock?.qty).toBe(8);
    expect(stock?.minQty).toBe(5);
  });

  it("who-has harvest-board returns only VAN-21", async () => {
    const res = await request(app).get("/api/parts/harvest-board/who-has").expect(200);
    expect(res.body.partId).toBe("harvest-board");
    expect(res.body.vans).toHaveLength(1);
    expect(res.body.vans[0]).toMatchObject({ vanId: "VAN-21", technicianName: "David", qty: 1 });
  });

  it("WO-19482 carries Fryer #17 serial FP17-88421 and history length 2", async () => {
    const res = await request(app).get("/api/jobs/WO-19482").expect(200);
    expect(res.body.asset.serial).toBe("FP17-88421");
    expect(res.body.asset.label).toBe("Fryer #17");
    expect(res.body.history).toHaveLength(2);
    const historyIds = res.body.history.map((h: any) => h.jobId).sort();
    expect(historyIds).toEqual(["WO-19101", "WO-19220"]);
  });
});
