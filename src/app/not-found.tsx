import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <section className="glass max-w-md p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rain-soft">404</p>
        <h1 className="mt-3 text-2xl font-semibold">This route is outside the forecast.</h1>
        <p className="mt-3 text-sm text-ink-dim">Return to your household risk dashboard.</p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-11 items-center rounded-full bg-rain px-5 text-sm font-semibold text-sky-deep"
        >
          Back to Stormwise
        </Link>
      </section>
    </main>
  );
}
