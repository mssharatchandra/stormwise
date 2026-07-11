"use client";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <section className="glass max-w-lg p-8 text-center" role="alert">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-danger">
          Stormwise could not load
        </p>
        <h1 className="mt-3 text-2xl font-semibold">Your saved profile is still safe.</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-dim">
          A temporary application error occurred. Retry now; live providers may recover without
          changing anything you entered.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 min-h-11 rounded-full bg-rain px-5 text-sm font-semibold text-sky-deep"
        >
          Try again
        </button>
      </section>
    </main>
  );
}
