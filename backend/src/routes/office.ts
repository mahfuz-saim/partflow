import { Router } from "express";
import prisma from "../prisma";

const router = Router();

router.get("/home", async (_req, res) => {
  try {
    const vans = await prisma.van.findMany({
      include: {
        technician: true,
        stock: { include: { part: true } }
      },
      orderBy: { id: "asc" }
    });

    const vanIds = vans.map((v) => v.id);

    const result = await Promise.all(
      vans.map(async (v) => {
        // inventoryValue
        const value = v.stock.reduce(
          (acc, s) => acc + s.qty * s.part.unitCost,
          0
        );
        const lowRows = v.stock.filter((s) => s.qty < s.minQty);
        const lowPartNames = lowRows
          .map((s) => s.part.name)
          .sort((a, b) => a.localeCompare(b));
        return {
          vanId: v.id,
          technicianId: v.technician?.id ?? null,
          technicianName: v.technician?.name ?? null,
          inventoryValue: Math.round(value),
          lowStockCount: lowPartNames.length,
          lowPartNames
        };
      })
    );

    // Stable sort VAN-12, VAN-17, VAN-21
    result.sort((a, b) => vanIds.indexOf(a.vanId) - vanIds.indexOf(b.vanId));

    res.json({
      shop: "ABC Commercial Kitchen Service",
      vans: result
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: "Failed to load office home" });
  }
});

export default router;
