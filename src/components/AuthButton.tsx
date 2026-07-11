"use client";

import { useAuth } from "@/components/AuthProvider";

export function AuthButton() {
  const { user, pending, error, signIn, signOut } = useAuth();

  return (
    <div className="relative flex items-center gap-2">
      {user ? (
        <>
          <span
            className="hidden max-w-40 truncate text-xs text-ink-dim sm:block"
            title={user.email ?? user.name ?? undefined}
          >
            {user.name ?? user.email}
          </span>
          <button
            type="button"
            onClick={() => void signOut()}
            disabled={pending}
            className="rounded-full border border-glass-border bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10 disabled:opacity-50"
          >
            {pending ? "Signing out…" : "Sign out"}
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => void signIn()}
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-sky-deep shadow-lg shadow-black/20 hover:bg-blue-50 disabled:opacity-60"
        >
          <span aria-hidden className="text-sm font-bold text-[#4285f4]">G</span>
          {pending ? "Connecting…" : "Continue with Google"}
        </button>
      )}
      {error ? (
        <p className="absolute right-0 top-full z-30 mt-2 w-64 rounded-xl border border-danger/30 bg-sky-mid p-3 text-xs text-danger shadow-xl">
          {error}
        </p>
      ) : null}
    </div>
  );
}
