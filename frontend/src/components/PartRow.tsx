import StatusPill from "./StatusPill";

type Props = {
  name: string;
  qty: number;
  minQty: number;
  unitPrice?: number;
  showPrice?: boolean;
};

export default function PartRow({ name, qty, minQty, unitPrice, showPrice }: Props) {
  const low = qty < minQty;
  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-sand bg-white px-3 py-2">
      <div className="min-w-0">
        <div className="truncate text-sm font-medium text-ink">{name}</div>
        <div className="text-xs text-muted">
          Qty {qty} · Min {minQty}
          {showPrice && unitPrice != null ? ` · $${unitPrice}` : ""}
        </div>
      </div>
      <StatusPill status={low ? "low" : "ok"}>{low ? "LOW" : "OK"}</StatusPill>
    </div>
  );
}
