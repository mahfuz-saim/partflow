import { Link } from "react-router-dom";

export default function ClosingQuestion() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center text-center">
      <p className="mb-6 text-sm uppercase tracking-widest text-muted">
        One question
      </p>
      <h1 className="text-2xl font-semibold leading-snug text-navy sm:text-3xl">
        If we could remove one annoying admin process from your shop tomorrow —
        what would you pick?
      </h1>
      <Link
        to="/"
        className="mt-10 rounded-md border border-navy px-4 py-2 text-sm text-navy hover:bg-navy hover:text-white"
      >
        Back to home
      </Link>
    </div>
  );
}
