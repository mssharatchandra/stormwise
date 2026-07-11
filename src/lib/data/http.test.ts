import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { fetchJson, UpstreamError } from "@/lib/data/http";

const Schema = z.object({ value: z.number() });
const URL = "https://provider.example/data";

afterEach(() => vi.unstubAllGlobals());

describe("fetchJson", () => {
  it("returns only schema-validated data", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ value: 42, ignored: "field" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchJson(URL, Schema)).resolves.toEqual({ value: 42 });
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0]?.[1]?.headers).toMatchObject({ Accept: "application/json" });
  });

  it("converts non-success responses into bounded operational errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("x".repeat(800), { status: 503 })));

    const error = await fetchJson(URL, Schema).catch((cause: unknown) => cause);
    expect(error).toBeInstanceOf(UpstreamError);
    expect(error).toMatchObject({ upstreamStatus: 503, statusCode: 502, code: "UPSTREAM_ERROR" });
    expect((error as Error).message.length).toBeLessThan(600);
  });

  it("rejects malformed JSON and schema drift", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("not-json", { status: 200 })));
    await expect(fetchJson(URL, Schema)).rejects.toMatchObject({ upstreamStatus: 502 });

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ value: "42" }))));
    await expect(fetchJson(URL, Schema)).rejects.toThrow(/schema mismatch/);
  });

  it("enforces an upstream deadline", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
        })
      )
    );

    await expect(fetchJson(URL, Schema, { timeoutMs: 5 })).rejects.toMatchObject({
      upstreamStatus: 504,
      code: "UPSTREAM_ERROR",
    });
  });
});
