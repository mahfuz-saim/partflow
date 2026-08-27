import { Router } from "express";
import prisma from "../prisma";
import { badRequest, notFound } from "../lib/errors";
import { computeInvoiceDraft } from "../lib/invoice";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const jobs = await prisma.job.findMany({
      include: {
        site: true,
        technician: true,
        asset: true
      }
    });
    const result = jobs.map((j) => ({
      id: j.id,
      status: j.status,
      summary: j.summary,
      siteName: j.site.name,
      technicianName: j.technician.name,
      vanId: j.vanId,
      assetLabel: j.asset?.label ?? null
    }));
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: "Failed to load jobs" });
  }
});

export async function getJobDetail(jobId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      site: true,
      asset: true,
      technician: true,
      waitingPart: true,
      parts: { include: { part: true } }
    }
  });
  if (!job) return null;

  let history: Array<{ jobId: string; completedAt: Date | null; summary: string; parts: string[] }> = [];
  if (job.assetId) {
    const past = await prisma.job.findMany({
      where: {
        assetId: job.assetId,
        status: "complete",
        id: { not: jobId }
      },
      include: { parts: { include: { part: true } } },
      orderBy: { completedAt: "desc" }
    });
    history = past.map((p) => ({
      jobId: p.id,
      completedAt: p.completedAt,
      summary: p.summary,
      parts: p.parts.map((jp) => jp.part.name)
    }));
  }

  const partsUsed = job.parts.map((jp) => ({
    partId: jp.partId,
    name: jp.part.name,
    qty: jp.qty,
    sellPrice: jp.sellPrice
  }));

  return {
    id: job.id,
    status: job.status,
    summary: job.summary,
    siteName: job.site.name,
    siteAddress: job.site.address,
    technicianId: job.technicianId,
    technicianName: job.technician.name,
    vanId: job.vanId,
    asset: job.asset
      ? {
          id: job.asset.id,
          label: job.asset.label,
          brand: job.asset.brand,
          model: job.asset.model,
          serial: job.asset.serial,
          installedYear: job.asset.installedYear
        }
      : null,
    history,
    partsUsed,
    partsDecision: job.partsDecision,
    waitingPartId: job.waitingPartId,
    waitingPartName: job.waitingPart?.name ?? null,
    waitingEta: job.waitingEta,
    laborHours: job.laborHours,
    laborRate: job.laborRate,
    afterHours: job.afterHours,
    canComplete: job.partsDecision === "used" || job.partsDecision === "no_parts"
  };
}

router.get("/:jobId", async (req, res) => {
  const { jobId } = req.params;
  const detail = await getJobDetail(jobId);
  if (!detail) return notFound(res, "Job not found");
  res.json(detail);
});

router.get("/:jobId/invoice", async (req, res) => {
  const { jobId } = req.params;
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { site: true, parts: { include: { part: true } } }
  });
  if (!job) return notFound(res, "Job not found");
  res.json(computeInvoiceDraft(job));
});

// ---------- Write routes ----------

router.post("/:jobId/use-part", async (req, res) => {
  const { jobId } = req.params;
  const { partId } = req.body ?? {};
  const qty: number = Number(req.body?.qty ?? 1);
  if (!partId) return badRequest(res, "partId required");
  if (!Number.isFinite(qty) || qty < 1) return badRequest(res, "qty must be >= 1");

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return notFound(res, "Job not found");
  if (job.status === "complete") return badRequest(res, "Job already complete");

  const part = await prisma.part.findUnique({ where: { id: partId } });
  if (!part) return notFound(res, "Part not found");

  const stock = await prisma.vanStock.findUnique({
    where: { vanId_partId: { vanId: job.vanId, partId } }
  });
  if (!stock || stock.qty === 0) return badRequest(res, "Not on this van");

  try {
    await prisma.$transaction(async (tx) => {
      await tx.jobPart.create({
        data: { jobId, partId, qty, sellPrice: part.sellPrice }
      });
      await tx.vanStock.update({
        where: { vanId_partId: { vanId: job.vanId, partId } },
        data: { qty: { decrement: qty } }
      });
      await tx.job.update({
        where: { id: jobId },
        data: { partsDecision: "used" }
      });
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: "Use-part failed" });
  }

  const detail = await getJobDetail(jobId);
  res.json(detail);
});

router.post("/:jobId/no-parts", async (req, res) => {
  const { jobId } = req.params;
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return notFound(res, "Job not found");
  if (job.status === "complete") return badRequest(res, "Job already complete");

  await prisma.job.update({
    where: { id: jobId },
    data: { partsDecision: "no_parts" }
  });
  const detail = await getJobDetail(jobId);
  res.json(detail);
});

router.post("/:jobId/complete", async (req, res) => {
  const { jobId } = req.params;
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return notFound(res, "Job not found");
  if (job.status === "complete") return badRequest(res, "Job already complete");
  if (job.partsDecision !== "used" && job.partsDecision !== "no_parts") {
    return badRequest(res, "Parts decision required before completing");
  }
  await prisma.job.update({
    where: { id: jobId },
    data: { status: "complete", completedAt: new Date() }
  });
  const detail = await getJobDetail(jobId);
  res.json(detail);
});

router.post("/:jobId/waiting-on-part", async (req, res) => {
  const { jobId } = req.params;
  const { partId, eta } = req.body ?? {};
  if (!partId) return badRequest(res, "partId required");
  if (!eta) return badRequest(res, "eta required");

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return notFound(res, "Job not found");
  if (job.status === "complete") return badRequest(res, "Job already complete");

  const part = await prisma.part.findUnique({ where: { id: partId } });
  if (!part) return notFound(res, "Part not found");

  await prisma.job.update({
    where: { id: jobId },
    data: {
      status: "waiting_on_part",
      waitingPartId: partId,
      waitingEta: eta
    }
  });
  const detail = await getJobDetail(jobId);
  res.json(detail);
});

router.patch("/:jobId", async (req, res) => {
  const { jobId } = req.params;
  const { afterHours } = req.body ?? {};

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return notFound(res, "Job not found");

  const data: Record<string, unknown> = {};
  if (typeof afterHours === "boolean") data.afterHours = afterHours;

  await prisma.job.update({ where: { id: jobId }, data });
  const detail = await getJobDetail(jobId);
  res.json(detail);
});

router.post("/:jobId/invoice/send-qb", async (req, res) => {
  const { jobId } = req.params;
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return notFound(res, "Job not found");
  res.json({ ok: true, message: "Draft — send in QuickBooks" });
});

export default router;
