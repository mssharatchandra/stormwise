export default function Loading() {
  return (
    <main className="grid min-h-dvh place-items-center" aria-label="Loading Stormwise">
      <div className="flex items-center gap-3 text-sm text-ink-dim" role="status">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-rain border-t-transparent" />
        Loading Stormwise…
      </div>
    </main>
  );
}
