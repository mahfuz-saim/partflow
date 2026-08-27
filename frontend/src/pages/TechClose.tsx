import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api, type JobDetail, type VanDetail } from "../api";
import PhoneFrame from "../components/PhoneFrame";

const DEMO_JOB = "WO-19482";

export default function TechClose() {
  const navigate = useNavigate();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [van, setVan] = useState<VanDetail | null>(null);
  const [pickOpen, setPickOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function refresh() {
    Promise.all([api.job(DEMO_JOB), api.van("VAN-12")])
      .then(([j, v]) => {
        setJob(j);
        setVan(v);
      })
      .catch((e) => setErr(e.message));
  }
  useEffect(refresh, []);

  async function onUsePart(partId: string) {
    try {
      const j = await api.usePart(DEMO_JOB, partId);
      setJob(j);
      setPickOpen(false);
      const v = await api.van("VAN-12");
      setVan(v);
      toast.success(`${partId} on the job`);
    } catch (e: any) {
      toast.error(e.message);
    }
  }
  async function onNoParts() {
    try {
      const j = await api.noParts(DEMO_JOB);
      setJob(j);
      toast.success("No parts recorded");
    } catch (e: any) {
      toast.error(e.message);
    }
  }
  async function onComplete() {
    try {
      const j = await api.completeJob(DEMO_JOB);
      setJob(j);
      toast.success("Job complete");
      navigate(`/jobs/${j.id}/invoice`);
    } catch (e: any) {
      toast.error(e.message);
    }
  }

  if (err) return <p className="text-red">Error: {err}</p>;
  if (!job || !van) return <p>Loading…</p>;

  const canComplete = job.canComplete && job.status !== "complete";

  return (
    <PhoneFrame>
      <div className="flex min-h-full flex-col">
        <div className="border-b border-sand bg-white px-5 py-4">
          <div className="text-xs text-muted">{job.id}</div>
          <div className="text-base font-semibold text-navy">{job.siteName}</div>
          {job.asset && (
            <div className="text-sm text-ink">{job.asset.label}</div>
          )}
        </div>

        <div className="flex-1 space-y-4 px-5 py-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setPickOpen(true)}
              disabled={job.status === "complete"}
              className="rounded-lg bg-rust px-4 py-3 text-sm font-semibold text-white disabled:opacity-40"
            >
              Used a part
            </button>
            <button
              onClick={onNoParts}
              disabled={job.status === "complete"}
              className="rounded-lg border border-navy bg-white px-4 py-3 text-sm font-semibold text-navy disabled:opacity-40"
            >
              No parts
            </button>
          </div>

          {job.partsDecision === null && job.status !== "complete" && (
            <p className="text-sm text-muted">Answer parts first.</p>
          )}

          {job.partsUsed.length > 0 && (
            <div className="rounded-md border border-sand bg-white p-3">
              <div className="mb-1 text-xs font-semibold uppercase text-muted">
                On this job
              </div>
              <ul className="space-y-1 text-sm">
                {job.partsUsed.map((p, i) => (
                  <li key={i} className="flex justify-between">
                    <span>
                      {p.name} × {p.qty}
                    </span>
                    <span className="font-mono">${p.sellPrice}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {job.partsDecision === "no_parts" && job.status !== "complete" && (
            <div className="rounded-md border border-sand bg-sand p-3 text-sm">
              No parts used. Labor only.
            </div>
          )}

          <button
            onClick={onComplete}
            disabled={!canComplete}
            className="w-full rounded-lg bg-navy px-4 py-3 text-base font-semibold text-white disabled:opacity-40"
          >
            Complete job
          </button>
          {!canComplete && job.status !== "complete" && (
            <p className="text-xs text-muted">Answer parts first.</p>
          )}
          {job.status === "complete" && (
            <Link
              to={`/jobs/${job.id}/invoice`}
              className="block w-full rounded-lg bg-green px-4 py-3 text-center text-base font-semibold text-white"
            >
              Show office the invoice
            </Link>
          )}
        </div>

        {pickOpen && (
          <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40">
            <div className="w-[390px] max-w-full rounded-t-2xl bg-white p-4 shadow-xl">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-navy">Used a part</h3>
                <button
                  onClick={() => setPickOpen(false)}
                  className="text-muted"
                >
                  Close
                </button>
              </div>
              <ul className="max-h-[420px] space-y-2 overflow-y-auto">
                {van.parts.map((p) => {
                  const disabled = p.qty === 0;
                  return (
                    <li key={p.partId}>
                      <button
                        disabled={disabled}
                        onClick={() => onUsePart(p.partId)}
                        className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-left ${
                          disabled
                            ? "cursor-not-allowed border-sand bg-sand opacity-60"
                            : "border-sand bg-white hover:bg-sand"
                        }`}
                      >
                        <span>
                          <div className="font-medium text-ink">{p.name}</div>
                          <div className="text-xs text-muted">Qty {p.qty}</div>
                        </span>
                        <span className="text-xs font-semibold">
                          {disabled ? "Not on van" : `Use 1 · $${p.sellPrice}`}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </div>
    </PhoneFrame>
  );
}
