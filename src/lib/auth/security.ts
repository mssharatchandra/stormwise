/** Pure authentication boundary checks, separated for deterministic tests. */

export const RECENT_SIGN_IN_SECONDS = 5 * 60;

export function isRecentSignIn(authTime: number, nowSeconds: number): boolean {
  if (!Number.isFinite(authTime) || !Number.isFinite(nowSeconds)) return false;
  const age = nowSeconds - authTime;
  return age >= -60 && age <= RECENT_SIGN_IN_SECONDS;
}

export function isSameOrigin(origin: string | null, expectedHost: string | null): boolean {
  if (!origin) return true;
  if (!expectedHost) return false;
  try {
    return new URL(origin).host === expectedHost;
  } catch {
    return false;
  }
}
