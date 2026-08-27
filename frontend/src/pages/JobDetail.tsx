import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, type JobDetail } from "../api";
import StatusPill from "../components/StatusPill";

export default function JobDetailPage() {
  const { jobId = "" } = useParams<{ jobId: string }>();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api.job(jobId).then(setJob).catch((e) => setErr(e.message));
  }, [jobId]);

  if (err) return <p className="text-red">Error: {err}</p>;
  if (!job) return <p>Loading…</p>;

  const status =
    job.status === "complete"
      ? "complete"
      : job.status === "waiting_on_part"
      ? "waiting"
      : "open";

  return (
    <div>
      <div className="mb-2 flex items-center gap-3">
        <h1 className="text-3xl font-bold text-navy">{job.id}</h1>
        <StatusPill status={status as any}>{status.toUpperCase()}</StatusPill>
      </div>
      <p className="text-muted">
        {job.siteName} · {job.siteAddress}
      </p>
      <p className="text-muted">
        Tech {job.technicianName} · Van {job.vanId}
      </p>

      <p className="mt-4 text-ink">{job.summary}</p>

      {job.waitingPartName && (
        <div className="mt-4 rounded-md border border-gold bg-sand px-3 py-2 text-sm">
          Likely part: <span className="font-semibold">{job.waitingPartName}</span>
          {job.waitingEta ? ` · ETA ${job.waitingEta}` : ""}
        </div>
      )}

      {job.asset && (
        <section className="mt-6 rounded-lg border border-sand bg-white p-4">
          <h2 className="mb-2 text-lg font-semibold text-navy">Asset</h2>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="font-mono text-ink">{job.asset.label}</div>
            <div className="text-muted">{job.asset.brand}</div>
            <div className="text-muted">Model</div>
            <div className="font-mono">{job.asset.model}</div>
            <div className="text-muted">Serial</div>
            <div className="font-mono">{job.asset.serial}</div>
            <div className="text-muted">Installed</div>
            <div>{job.asset.installedYear}</div>
          </div>
        </section>
      )}

      <section className="mt-6">
        <h2 className="mb-2 text-lg font-semibold text-navy">Previous visits</h2>
        {job.history.length === 0 ? (
          <p className="text-sm text-muted">No prior visits.</p>
        ) : (
          <ul className="divide-y divide-sand rounded-lg border border-sand bg-white">
            {job.history.map((h) => (
              <li key={h.jobId} className="px-4 py-2 text-sm">
                <span className="font-mono text-navy">{h.jobId}</span> · {h.summary}
                {h.parts.length > 0 && (
                  <span className="ml-2 text-muted">({h.parts.join(", ")})</span>
                )}
                {h.completedAt && (
                  <span className="ml-2 text-xs text-muted">
                    {new Date(h.completedAt).toLocaleDateString()}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6">
        <h2 className="mb-2 text-lg font-semibold text-navy">Parts on this job</h2>
        {job.partsUsed.length === 0 ? (
          <p className="text-sm text-muted">None yet.</p>
        ) : (
          <ul className="divide-y divide-sand rounded-lg border border-sand bg-white">
            {job.partsUsed.map((p, i) => (
              <li key={i} className="flex justify-between px-4 py-2 text-sm">
                <span>{p.name} × {p.qty}</span>
                <span className="font-mono">${p.sellPrice}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        {job.status === "complete" ? (
          <Link
            to={`/jobs/${job.id}/invoice`}
            className="rounded-md bg-rust px-4 py-2 font-medium text-white hover:bg-rust-2"
          >
            Open invoice draft
          </Link>
        ) : (
          <>
            <Link
              to="/tech"
              className="rounded-md bg-navy px-4 py-2 font-medium text-white hover:bg-navy-2"
            >
              Mike's phone for this job
            </Link>
            {job.waitingPartName && (
              <Link
                to="/who-has"
                className="rounded-md border border-navy px-4 py-2 text-navy hover:bg-navy hover:text-white"
              >
                Who has this part
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
}
