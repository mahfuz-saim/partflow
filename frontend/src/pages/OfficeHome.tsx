import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, type Job, type OfficeHome } from "../api";
import { formatMoney } from "../lib/utils";

export default function OfficeHome() {
  const [home, setHome] = useState<OfficeHome | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.officeHome(), api.jobs()])
      .then(([h, j]) => {
        setHome(h);
        setJobs(j);
      })
      .catch((e) => setErr(e.message));
  }, []);

  if (err) return <p className="text-red">Error: {err}</p>;
  if (!home) return <p>Loading…</p>;

  const openJobs = jobs.filter((j) => j.status !== "complete");

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-navy">Today</h1>
        <p className="text-muted">
          {home.vans.length} vans. The numbers are only true if the techs tap.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {home.vans.map((v) => (
          <Link
            key={v.vanId}
            to={`/vans/${v.vanId}`}
            className="rounded-lg border border-sand bg-white p-4 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-baseline justify-between">
              <div className="text-xl font-semibold text-navy">
                {v.technicianName ?? "Unassigned"}
              </div>
              <div className="text-sm text-muted">{v.vanId}</div>
            </div>
            <div className="mt-2 text-2xl font-bold text-ink">
              ${formatMoney(v.inventoryValue)}
            </div>
            <div className="mt-1 text-sm">
              <span
                className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                  v.lowStockCount > 0 ? "bg-rust text-white" : "bg-green text-white"
                }`}
              >
                {v.lowStockCount} low
              </span>
              {v.lowStockCount > 0 && (
                <span className="ml-2 text-muted">
                  {v.lowPartNames.join(", ")}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 mb-3 text-xl font-bold text-navy">Open jobs</h2>
      {openJobs.length === 0 ? (
        <p className="text-muted">No open jobs.</p>
      ) : (
        <ul className="divide-y divide-sand rounded-lg border border-sand bg-white">
          {openJobs.map((j) => (
            <li key={j.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <div className="font-medium text-ink">
                  <Link to={`/jobs/${j.id}`} className="text-navy hover:underline">
                    {j.id}
                  </Link>{" "}
                  · {j.summary}
                </div>
                <div className="text-sm text-muted">
                  {j.siteName} · {j.technicianName} · {j.vanId}
                  {j.assetLabel ? ` · ${j.assetLabel}` : ""}
                </div>
              </div>
              <Link
                to={`/jobs/${j.id}`}
                className="rounded-md border border-navy px-3 py-1 text-sm text-navy hover:bg-navy hover:text-white"
              >
                Open
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
