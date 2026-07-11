import { expect, test } from "@playwright/test";

test("onboarding and authentication entry points are usable", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/Stormwise/);
  await expect(page.getByText("Stormwise", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Namaskara/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect(page.getByLabel("Where is home?")).toBeVisible();
});

test("anonymous session endpoint never invents a user", async ({ request }) => {
  const response = await request.get("/api/auth/session");
  expect(response.ok()).toBe(true);
  await expect(response.json()).resolves.toEqual({ user: null });
});

test("live Bengaluru risk endpoint returns traceable real-data dimensions", async ({ request }) => {
  test.setTimeout(45_000);
  const response = await request.get("/api/risk?lat=12.9716&lng=77.5946");
  expect(response.ok()).toBe(true);
  const payload = (await response.json()) as {
    weather: { fetchedAt: string; hourly: unknown[] };
    terrain: { elevationM: number };
    flood: { riverDischargeM3s: number };
    risk: { composite: number; level: string };
  };

  expect(Date.parse(payload.weather.fetchedAt)).not.toBeNaN();
  expect(payload.weather.hourly).toHaveLength(24);
  expect(payload.terrain.elevationM).toBeGreaterThan(0);
  expect(payload.flood.riverDischargeM3s).toBeGreaterThanOrEqual(0);
  expect(payload.risk.composite).toBeGreaterThanOrEqual(0);
  expect(["low", "moderate", "high", "severe"]).toContain(payload.risk.level);
});
