import { describe, expect, it } from "vitest";
import request from "supertest";
import createApp from "../src/app";

const app = createApp();

describe("who-has", () => {
  it("harvest-board -> VAN-21 qty 1", async () => {
    const res = await request(app).get("/api/parts/harvest-board/who-has").expect(200);
    expect(res.body.vans).toHaveLength(1);
    expect(res.body.vans[0]).toMatchObject({ vanId: "VAN-21", qty: 1 });
  });

  it("igniter -> includes VAN-12", async () => {
    const res = await request(app).get("/api/parts/igniter/who-has").expect(200);
    const ids = res.body.vans.map((v: any) => v.vanId);
    expect(ids).toContain("VAN-12");
  });
});
