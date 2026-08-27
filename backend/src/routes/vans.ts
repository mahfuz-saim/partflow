import { Router } from "express";
import prisma from "../prisma";
import { notFound } from "../lib/errors";

const router = Router();

router.get("/:vanId", async (req, res) => {
  try {
    const { vanId } = req.params;
    const van = await prisma.van.findUnique({
      where: { id: vanId },
      include: {
        technician: true,
        stock: { include: { part: true } }
      }
    });
    if (!van) return notFound(res, "Van not found");

    const value = van.stock.reduce(
      (acc, s) => acc + s.qty * s.part.unitCost,
      0
    );

    const parts = van.stock.map((s) => {
      const status: "red" | "green" = s.qty < s.minQty ? "red" : "green";
      return {
        partId: s.partId,
        name: s.part.name,
        qty: s.qty,
        minQty: s.minQty,
        status,
        sellPrice: s.part.sellPrice,
        unitCost: s.part.unitCost
      };
    });

    // Sort red first, then name asc
    parts.sort((a, b) => {
      if (a.status !== b.status) return a.status === "red" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    res.json({
      vanId: van.id,
      technicianName: van.technician?.name ?? null,
      inventoryValue: Math.round(value),
      parts
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: "Failed to load van" });
  }
});

export default router;
