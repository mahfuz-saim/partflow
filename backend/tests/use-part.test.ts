import { describe, expect, it } from "vitest";
import request from "supertest";
import createApp from "../src/app";
import prisma from "../src/prisma";

const app = createApp();

describe("use-part", () => {
  it("POST thermostat decrements qty 8->7 and creates JobPart @ sellPrice 119", async () => {
    const res = await request(app)
      .post("/api/jobs/WO-19482/use-part")
      .send({ partId: "thermostat" })
      .expect(200);

    expect(res.body.partsDecision).toBe("used");
    expect(res.body.partsUsed).toHaveLength(1);
    expect(res.body.partsUsed[0]).toMatchObject({ partId: "thermostat", sellPrice: 119, qty: 1 });

    const stock = await prisma.vanStock.findUnique({
      where: { vanId_partId: { vanId: "VAN-12", partId: "thermostat" } }
    });
    expect(stock?.qty).toBe(7);
  });

  it("Invoice after use-part thermostat: labor 217.5 + part 119 = total 336.5", async () => {
    await request(app)
      .post("/api/jobs/WO-19482/use-part")
      .send({ partId: "thermostat" })
      .expect(200);

    const inv = await request(app).get("/api/jobs/WO-19482/invoice").expect(200);
    expect(inv.body.lines).toEqual([
      { kind: "labor", description: "Labor 1.5 hr", amount: 217.5 },
      { kind: "part",  description: "Thermostat × 1", amount: 119 }
    ]);
    expect(inv.body.total).toBe(336.5);
  });

  it("Second thermostat use decrements qty 7->6", async () => {
    await request(app).post("/api/jobs/WO-19482/use-part").send({ partId: "thermostat" }).expect(200);
    await request(app).post("/api/jobs/WO-19482/use-part").send({ partId: "thermostat" }).expect(200);

    const stock = await prisma.vanStock.findUnique({
      where: { vanId_partId: { vanId: "VAN-12", partId: "thermostat" } }
    });
    expect(stock?.qty).toBe(6);
  });

  it("Harvest-board on VAN-12 (qty 0) -> 400 'Not on this van'", async () => {
    const res = await request(app)
      .post("/api/jobs/WO-19482/use-part")
      .send({ partId: "harvest-board" })
      .expect(400);
    expect(res.body.detail).toBe("Not on this van");
  });
});
