import { expect, test } from "@playwright/test";

test("local-first onboarding is usable without an account", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/Stormwise/);
  await expect(page.getByText("Stormwise", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Namaskara/ })).toBeVisible();
  await expect(page.getByLabel("Where is home?")).toBeVisible();
  await expect(page.getByText(/No account required/)).toBeVisible();
});

test("pitch page explains the product and evidence chain", async ({ page }) => {
  await page.goto("/pitch");
  await expect(page).toHaveTitle(/Stormwise/);
  await expect(page.getByRole("heading", { name: /Know what the storm means for you/ })).toBeVisible();
  await expect(page.getByText("Real inputs. Deterministic risk. Grounded guidance.")).toBeVisible();
});

test("saved household reaches live dashboard and alert center", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "stormwise:profile",
      JSON.stringify({
        name: "Jury Demo",
        home: { lat: 12.9716, lng: 77.5946 },
        homeLabel: "Bengaluru",
        work: null,
        workLabel: null,
        commuteMode: "wfh",
        dwelling: "apartment-high",
        householdAdults: 2,
        householdChildren: 0,
        householdElderly: 0,
        hasPets: false,
        hasMedicalNeeds: false,
        hasVehicleInBasement: false,
        locale: "en",
      })
    );
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Stay ahead of the water/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Live web alerts" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Enable browser alerts|Alerts enabled/ })).toBeVisible();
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

test("invalid API input is rejected instead of fabricated", async ({ request }) => {
  const response = await request.get("/api/risk?lat=999&lng=999");
  expect(response.status()).toBe(400);
});
