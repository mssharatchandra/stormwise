import { describe, expect, it } from "vitest";
import { isRecentSignIn, isSameOrigin } from "@/lib/auth/security";

describe("authentication boundary checks", () => {
  it("accepts an ID token minted in the last five minutes", () => {
    expect(isRecentSignIn(1_000, 1_299)).toBe(true);
    expect(isRecentSignIn(1_000, 1_300)).toBe(true);
  });

  it("rejects stale, invalid, and implausibly future auth times", () => {
    expect(isRecentSignIn(1_000, 1_301)).toBe(false);
    expect(isRecentSignIn(Number.NaN, 1_000)).toBe(false);
    expect(isRecentSignIn(1_061, 1_000)).toBe(false);
  });

  it("accepts same-origin requests including forwarded deployment hosts", () => {
    expect(isSameOrigin("https://stormwise.vercel.app", "stormwise.vercel.app")).toBe(true);
    expect(isSameOrigin("http://localhost:3000", "localhost:3000")).toBe(true);
    expect(isSameOrigin(null, "stormwise.vercel.app")).toBe(true);
  });

  it("rejects cross-origin and malformed origins", () => {
    expect(isSameOrigin("https://attacker.example", "stormwise.vercel.app")).toBe(false);
    expect(isSameOrigin("not a url", "stormwise.vercel.app")).toBe(false);
    expect(isSameOrigin("https://stormwise.vercel.app", null)).toBe(false);
  });
});
