import { Job, JobPart, Part, Site } from "@prisma/client";

type JobWithRelations = Job & {
  site: Site;
  parts: (JobPart & { part: Part })[];
};

export function computeInvoiceDraft(job: JobWithRelations) {
  const laborAmount = job.laborHours * job.laborRate;
  const laborDesc = job.afterHours
    ? `After-hours labor ${job.laborHours} hr`
    : `Labor ${job.laborHours} hr`;

  const lines: Array<{ kind: "labor" | "part"; description: string; amount: number }> = [];
  lines.push({ kind: "labor", description: laborDesc, amount: laborAmount });

  for (const jp of job.parts) {
    const amount = jp.qty * jp.sellPrice;
    lines.push({
      kind: "part",
      description: `${jp.part.name} × ${jp.qty}`,
      amount
    });
  }

  const total = lines.reduce((acc, l) => acc + l.amount, 0);

  return {
    jobId: job.id,
    customer: job.site.name,
    status: "draft" as const,
    lines,
    total,
    paperContrast: {
      lines: [{ kind: "labor" as const, description: "Labor (from memory, Friday)", amount: laborAmount }],
      note: "Parts line blank. Invoice: Friday pile."
    }
  };
}
