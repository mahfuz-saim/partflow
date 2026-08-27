import { Router } from "express";
import prisma from "../prisma";
import { notFound } from "../lib/errors";

const router = Router();

router.get("/", async (_req, res) => {
  const parts = await prisma.part.findMany({ orderBy: { name: "asc" } });
  res.json(parts.map((p) => ({ partId: p.id, name: p.name })));
});

router.get("/:partId/who-has", async (req, res) => {
  const { partId } = req.params;
  const part = await prisma.part.findUnique({ where: { id: partId } });
  if (!part) return notFound(res, "Part not found");

  const stock = await prisma.vanStock.findMany({
    where: { partId, qty: { gt: 0 } },
    include: { van: { include: { technician: true } } }
  });

  const vans = stock
    .map((s) => ({
      vanId: s.vanId,
      technicianName: s.van.technician?.name ?? "(unassigned)",
      qty: s.qty
    }))
    .sort((a, b) => a.vanId.localeCompare(b.vanId));

  res.json({ partId: part.id, name: part.name, vans });
});

export default router;
