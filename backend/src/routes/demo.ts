import { Router } from "express";
import prisma from "../prisma";
import { seedDemo } from "../seed";

const router = Router();

router.post("/reset", async (_req, res) => {
  try {
    await seedDemo(prisma);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: "Reset failed" });
  }
});

export default router;
