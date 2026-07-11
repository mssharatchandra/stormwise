import type { z } from "zod";
import { AppError } from "@/lib/errors";

/**
 * Boundary-validated fetch: every external payload is parsed with Zod
 * before it enters the app. Fail loudly with the upstream URL so a broken
 * provider is diagnosable from logs, never silently swallowed.
 */
export class UpstreamError extends AppError {
  constructor(
    public readonly url: string,
    public readonly upstreamStatus: number,
    message: string
  ) {
    super(
      `Upstream ${upstreamStatus} from ${new URL(url).host}: ${message}`,
      502,
      "UPSTREAM_ERROR"
    );
    this.name = "UpstreamError";
  }
}

interface FetchJsonInit extends RequestInit {
  next?: { revalidate?: number };
  /** Hard deadline for the upstream call. Defaults to 15 seconds. */
  timeoutMs?: number;
}

export async function fetchJson<T>(
  url: string,
  schema: z.ZodType<T>,
  init: FetchJsonInit = {}
): Promise<T> {
  const { timeoutMs = 15_000, signal: callerSignal, ...requestInit } = init;
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const signal = callerSignal
    ? AbortSignal.any([callerSignal, timeoutSignal])
    : timeoutSignal;
  let res: Response;
  try {
    res = await fetch(url, {
      ...requestInit,
      headers: { Accept: "application/json", ...requestInit.headers },
      signal,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "network request failed";
    throw new UpstreamError(url, 504, message);
  }
  if (!res.ok) {
    const body = await res.text().catch(() => res.statusText);
    throw new UpstreamError(url, res.status, body.slice(0, 500));
  }
  const json: unknown = await res.json().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "invalid JSON";
    throw new UpstreamError(url, 502, message);
  });
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new UpstreamError(url, 502, `schema mismatch: ${parsed.error.message.slice(0, 300)}`);
  }
  return parsed.data;
}
