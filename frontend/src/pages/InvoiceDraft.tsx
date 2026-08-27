import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { api, type Invoice, type JobDetail } from "../api";
import { formatMoney } from "../lib/utils";

export default function InvoiceDraftPage() {
  const { jobId = "" } = useParams<{ jobId: string }>();
  const [inv, setInv] = useState<Invoice | null>(null);
  const [job, setJob] = useState<JobDetail | null>(null);
  const [paper, setPaper] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function refresh() {
    Promise.all([api.invoice(jobId), api.job(jobId)])
      .then(([i, j]) => {
        setInv(i);
        setJob(j);
      })
      .catch((e) => setErr(e.message));
  }
  useEffect(refresh, [jobId]);

  async function onAfterHours(next: boolean) {
    const j = await api.patchJob(jobId, { afterHours: next });
    setJob(j);
    const i = await api.invoice(jobId);
    setInv(i);
  }
  async function onSend() {
    const r = await api.sendQb(jobId);
    toast.success(r.message);
  }

  if (err) return <p className="text-red">Error: {err}</p>;
  if (!inv || !job) return <p>Loading…</p>;

  const displayLines = paper ? inv.paperContrast.lines : inv.lines;
  const total = paper
    ? displayLines.reduce((a, l) => a + l.amount, 0)
    : inv.total;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-baseline justify-between">
        <h1 className="text-3xl font-bold text-navy">Invoice draft</h1>
        <Link to={`/jobs/${jobId}`} className="text-sm text-muted hover:text-navy">
          ← Job
        </Link>
      </div>

      <div className="mb-4 rounded-lg border border-sand bg-white p-4">
        <div className="text-sm text-muted">Customer</div>
        <div className="text-lg font-semibold text-ink">{inv.customer}</div>
        <div className="text-sm text-muted">Job {inv.jobId}</div>
      </div>

      <table className="w-full rounded-lg border border-sand bg-white">
        <thead className="bg-sand text-left text-xs uppercase text-muted">
          <tr>
            <th className="px-4 py-2">Description</th>
            <th className="px-4 py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {displayLines.map((l, i) => (
            <tr key={i} className="border-t border-sand">
              <td className="px-4 py-2">{l.description}</td>
              <td className="px-4 py-2 text-right font-mono">
                ${formatMoney(l.amount)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-navy bg-cream">
            <td className="px-4 py-2 font-semibold">Total</td>
            <td className="px-4 py-2 text-right font-mono text-lg font-bold">
              ${formatMoney(total)}
            </td>
          </tr>
        </tfoot>
      </table>

      {paper && (
        <div className="mt-4 rounded-md border border-red bg-sand p-3 text-sm">
          {inv.paperContrast.note}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={paper}
            onChange={(e) => setPaper(e.target.checked)}
            className="h-4 w-4 accent-rust"
          />
          If this were paper
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={job.afterHours}
            onChange={(e) => onAfterHours(e.target.checked)}
            className="h-4 w-4 accent-rust"
          />
          After-hours labor
        </label>
        <button
          onClick={onSend}
          className="ml-auto rounded-md bg-rust px-4 py-2 font-semibold text-white hover:bg-rust-2"
        >
          Draft — send in QuickBooks
        </button>
      </div>
    </div>
  );
}
