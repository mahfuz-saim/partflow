type Props = {
  status: "red" | "green" | "open" | "waiting" | "complete" | "low" | "ok";
  children?: React.ReactNode;
};

export default function StatusPill({ status, children }: Props) {
  const map: Record<Props["status"], string> = {
    red: "bg-red text-white",
    green: "bg-green text-white",
    open: "bg-navy text-white",
    waiting: "bg-gold text-ink",
    complete: "bg-muted text-white",
    low: "bg-rust text-white",
    ok: "bg-green text-white"
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${map[status]}`}
    >
      {children ?? status.toUpperCase()}
    </span>
  );
}
