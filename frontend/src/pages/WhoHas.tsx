import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { api, type WhoHas } from "../api";

const DEMO_PART = "harvest-board";
const DEMO_JOB = "WO-19490";

export default function WhoHasPage() {
  const [params, setParams] = useSearchParams();
  const initial = params.get("part") ?? DEMO_PART;
  const [partId, setPartId] = useState(initial);
  const [options, setOptions] = useState<{ partId: string; name: string }[]>([]);
  const [who, setWho] = useState<WhoHas | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api.parts().then(setOptions).catch((e) => setErr(e.message));
  }, []);

  useEffect(() => {
    setWho(null);
    api.whoHas(partId).then(setWho).catch((e) => setErr(e.message));
    setParams({ part: partId }, { replace: true });
  }, [partId]);

  async function onMarkWaiting() {
    try {
      await api.waitingOnPart(DEMO_JOB, partId, "Tomorrow morning");
      toast.success("Job marked waiting on part");
    } catch (e: any) {
      toast.error(e.message);
    }
  }

  return (
    <div>
      <h1 className="mb-1 text-3xl font-bold text-navy">Who has this part?</h1>
      <p className="mb-6 text-muted">Pick a part. Vans with qty greater than 0 are shown.</p>

      <div className="mb-6">
        <label className="mb-1 block text-sm font-medium text-muted">
          Part
        </label>
        <select
          value={partId}
          onChange={(e) => setPartId(e.target.value)}
          className="w-full max-w-xs rounded-md border border-sand bg-white px-3 py-2 text-sm"
        >
          {options.map((o) => (
            <option key={o.partId} value={o.partId}>
              {o.name}
            </option>
          ))}
        </select>
      </div>

      {err && <p className="text-red">Error: {err}</p>}

      {who && (
        <div className="rounded-lg border border-sand bg-white p-4">
          <div className="mb-3 text-lg font-semibold text-navy">{who.name}</div>
          {who.vans.length === 0 ? (
            <p className="text-muted">
              No vans have this part right now. Check the warehouse or transfer one over.
            </p>
          ) : (
            <ul className="divide-y divide-sand">
              {who.vans.map((v) => (
                <li key={v.vanId} className="flex items-center justify-between py-2">
                  <span className="font-medium text-ink">
                    {v.vanId} · {v.technicianName}
                  </span>
                  <span className="rounded-md bg-sand px-2 py-0.5 text-sm font-mono">
                    {v.qty}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4">
            <button
              onClick={onMarkWaiting}
              disabled={who.vans.length === 0}
              className="rounded-md bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-2 disabled:opacity-50"
            >
              Mark waiting on part — Tomorrow morning
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
