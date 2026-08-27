import { describe, expect, it } from "vitest";
import request from "supertest";
import createApp from "../src/app";

const app = createApp();

describe("close gate", () => {
  it("complete without decision -> 400", async () => {
    const res = await request(app).post("/api/jobs/WO-19482/complete").expect(400);
    expect(res.body.detail).toBeDefined();
  });

  it("no-parts then complete succeeds; invoice has labor only", async () => {
    await request(app).post("/api/jobs/WO-19482/no-parts").expect(200);
    const done = await request(app).post("/api/jobs/WO-19482/complete").expect(200);
    expect(done.body.status).toBe("complete");

    const inv = await request(app).get("/api/jobs/WO-19482/invoice").expect(200);
    expect(inv.body.lines).toHaveLength(1);
    expect(inv.body.lines[0]).toMatchObject({ kind: "labor", amount: 217.5 });
    expect(inv.body.total).toBe(217.5);
  });
});
