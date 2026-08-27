import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api, type VanDetail } from "../api";
import { formatMoney } from "../lib/utils";
import PartRow from "../components/PartRow";

export default function VanDetailPage() {
  const { vanId = "" } = useParams<{ vanId: string }>();
  const [van, setVan] = useState<VanDetail | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api.van(vanId).then(setVan).catch((e) => setErr(e.message));
  }, [vanId]);

  if (err) return <p className="text-red">Error: {err}</p>;
  if (!van) return <p>Loading…</p>;

  return (
    <div>
      <div className="mb-6 flex items-baseline justify-between">
        <h1 className="text-3xl font-bold text-navy">
          {van.vanId} · {van.technicianName ?? "Unassigned"}
        </h1>
        <Link to="/" className="text-sm text-muted hover:text-navy">
          ← Back
        </Link>
      </div>

      <div className="mb-4 text-sm text-muted">
        Inventory:{" "}
        <span className="font-semibold text-ink">
          ${formatMoney(van.inventoryValue)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {van.parts.map((p) => (
          <PartRow
            key={p.partId}
            name={p.name}
            qty={p.qty}
            minQty={p.minQty}
            unitPrice={p.sellPrice}
            showPrice
          />
        ))}
      </div>
    </div>
  );
}
