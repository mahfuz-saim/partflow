import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api";
import { toast } from "sonner";

export default function Header() {
  const loc = useLocation();
  const navigate = useNavigate();

  async function onReset() {
    if (!confirm("Reset demo to start of meeting?")) return;
    try {
      await api.reset();
      toast.success("Demo reset.");
      navigate("/");
    } catch (e: any) {
      toast.error(e.message ?? "Reset failed");
    }
  }

  const isPhone = loc.pathname === "/tech";

  return (
    <header className="bg-navy text-white shadow">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="text-lg font-semibold tracking-tight">
          ABC Kitchen Service
        </Link>
        <div className="ml-auto flex items-center gap-1 rounded-md border border-white/10 p-1 text-sm">
          <Link
            to="/"
            className={`rounded px-3 py-1 ${!isPhone ? "bg-cream text-navy" : "text-white/80 hover:text-white"}`}
          >
            Office
          </Link>
          <Link
            to="/tech"
            className={`rounded px-3 py-1 ${isPhone ? "bg-cream text-navy" : "text-white/80 hover:text-white"}`}
          >
            Mike's phone
          </Link>
        </div>
        <Link
          to="/who-has"
          className="rounded-md bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20"
        >
          Who has this part
        </Link>
        <button
          onClick={onReset}
          className="rounded-md bg-rust px-3 py-1.5 text-sm font-medium text-white hover:bg-rust-2"
        >
          Reset demo
        </button>
        <Link
          to="/end"
          className="text-xs text-white/60 underline-offset-4 hover:underline"
        >
          End meeting question
        </Link>
      </div>
    </header>
  );
}
