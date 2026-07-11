import type { z } from "zod";

/**
 * Boundary-validated fetch: every external payload is parsed with Zod
 * before it enters the app. Fail loudly with the upstream URL so a broken
 * provider is diagnosable from logs, never silently swallowed.
 */
export class UpstreamError extends Error {
  constructor(
    public readonly url: string,
    public readonly status: number,
    message: string
  ) {
    super(`Upstream ${status} from ${new URL(url).host}: ${message}`);
    this.name = "UpstreamError";
  }
}

export async function fetchJson<T>(
  url: string,
  schema: z.ZodType<T>,
  init?: RequestInit & { next?: { revalidate?: number } }
): Promise<T> {
  const res = await fetch(url, {
    headers: { Accept: "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    throw new UpstreamError(url, res.status, await res.text().catch(() => res.statusText));
  }
  const json: unknown = await res.json();
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new UpstreamError(url, 502, `schema mismatch: ${parsed.error.message.slice(0, 300)}`);
  }
  return parsed.data;
}
