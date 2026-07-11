import { describe, expect, it } from "vitest";
import { NextResponse } from "next/server";
import { AppError } from "@/lib/errors";
import { badRequest, withApiErrors } from "@/lib/api/response";

describe("API response boundary", () => {
  it("uses a consistent invalid-request contract", async () => {
    const response = badRequest("bad coordinates");
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "bad coordinates",
      code: "INVALID_REQUEST",
    });
  });

  it("exposes only declared operational errors", async () => {
    const response = await withApiErrors(async () => {
      throw new AppError("provider unavailable", 502, "UPSTREAM_ERROR");
    });
    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({
      error: "provider unavailable",
      code: "UPSTREAM_ERROR",
    });
  });

  it("rethrows programmer errors for framework observability", async () => {
    await expect(
      withApiErrors(async () => {
        throw new TypeError("bug");
      })
    ).rejects.toThrow(TypeError);
  });

  it("passes successful responses through unchanged", async () => {
    const response = await withApiErrors(async () => NextResponse.json({ ok: true }));
    await expect(response.json()).resolves.toEqual({ ok: true });
  });
});
