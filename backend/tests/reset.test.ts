import { describe, expect, it } from "vitest";
import request from "supertest";
import createApp from "../src/app";
import prisma from "../src/prisma";

const app = createApp();

describe("reset", () => {
  it("after using thermostat, reset restores qty 8, job open, no JobParts on WO-19482", async () => {
    await request(app).post("/api/jobs/WO-19482/use-part").send({ partId: "thermostat" }).expect(200);
    await request(app).post("/api/demo/reset").expect(200);

    const stock = await prisma.vanStock.findUnique({
      where: { vanId_partId: { vanId: "VAN-12", partId: "thermostat" } }
    });
    expect(stock?.qty).toBe(8);

    const job = await prisma.job.findUnique({ where: { id: "WO-19482" } });
    expect(job?.status).toBe("open");
    expect(job?.partsDecision).toBeNull();

    const parts = await prisma.jobPart.findMany({ where: { jobId: "WO-19482" } });
    expect(parts).toHaveLength(0);
  });
});
