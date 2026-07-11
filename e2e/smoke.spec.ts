import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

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
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.setItem("stormwise:profile", JSON.stringify({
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
    }));
  });
  await page.reload();
  await expect(page.getByRole("heading", { name: /Stay ahead of the water/ })).toBeVisible();
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Live web alerts" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Enable browser alerts|Alerts enabled/ })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: /Stay ahead of the water/ })).toBeVisible();
  await page.getByRole("button", { name: "Edit profile" }).click();
  await expect(page.getByLabel("What should I call you?")).toHaveValue("Jury Demo");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByText("Saved on this device")).toBeVisible();
});

test("long real-world address labels do not crash or overflow the UI", async ({ page }) => {
  const longLabel = [
    "Manyata Embassy Business Park",
    "Nagavara",
    "Thanisandra Main Road",
    "Bengaluru North",
    "Bengaluru Urban District",
    "Karnataka",
    "560045",
    "India",
  ].join(", ");
  await page.goto("/");
  await page.evaluate((label) => {
    window.localStorage.setItem("stormwise:profile", JSON.stringify({
      name: "Jury Demo With A Long But Valid Household Name",
      home: { lat: 13.0422, lng: 77.6221 },
      homeLabel: label,
      work: null,
      workLabel: null,
      commuteMode: "wfh",
      dwelling: "apartment-high",
      householdAdults: 2,
      householdChildren: 1,
      householdElderly: 0,
      hasPets: false,
      hasMedicalNeeds: false,
      hasVehicleInBasement: false,
      locale: "en",
    }));
  }, longLabel);
  await page.reload();

  await expect(page.getByRole("heading", { name: /Stay ahead of the water/ })).toBeVisible();
  const audit = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    errorText: document.body.innerText.includes("This page couldn't load"),
  }));
  expect(audit.overflow).toBeLessThanOrEqual(1);
  expect(audit.errorText).toBe(false);
});

test("profile edit form accepts saved long labels without overlapping controls", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.setItem("stormwise:profile", JSON.stringify({
      name: "Jury Demo",
      home: { lat: 13.0422, lng: 77.6221 },
      homeLabel: "Manyata Embassy Business Park, Nagavara, Thanisandra Main Road, Bengaluru North, Bengaluru Urban District, Karnataka",
      work: { lat: 12.9279, lng: 77.6271 },
      workLabel: "Koramangala 5th Block, Near Jyoti Nivas College, Bengaluru South, Bengaluru Urban District, Karnataka",
      commuteMode: "car",
      dwelling: "apartment-high",
      householdAdults: 2,
      householdChildren: 0,
      householdElderly: 0,
      hasPets: false,
      hasMedicalNeeds: false,
      hasVehicleInBasement: false,
      locale: "en",
    }));
  });
  await page.reload();
  await page.getByRole("button", { name: "Edit profile" }).click();
  await expect(page.getByLabel("Where is home?")).toBeVisible();

  const audit = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    undersizedButtons: [...document.querySelectorAll("button")].filter((button) => {
      const rect = button.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && (rect.width < 44 || rect.height < 44);
    }).length,
  }));
  expect(audit.overflow).toBeLessThanOrEqual(1);
  expect(audit.undersizedButtons).toBe(0);
});

test("address suggestions push form content down instead of covering it", async ({ page }) => {
  await page.route("**/api/geocode?q=*", async (route) => {
    await route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        results: [
          {
            label:
              "AECS Layout, Priyadarshini Ward, Bengaluru East City Corporation, Bengaluru Urban District, Karnataka, India",
            location: { lat: 12.966, lng: 77.711 },
          },
          {
            label:
              "AECS Layout E Block, AECS Layout, Priyadarshini Ward, Bengaluru East City Corporation",
            location: { lat: 12.963, lng: 77.713 },
          },
          {
            label:
              "AECS Layout Park, Brookefield, Priyadarshini Ward, Bengaluru East City Corporation",
            location: { lat: 12.961, lng: 77.715 },
          },
        ],
      }),
    });
  });

  await page.goto("/");
  await page.getByLabel("What should I call you?").fill("Demo");
  await page.getByLabel("Where is home?").fill("aecs");
  await expect(page.getByRole("listbox")).toBeVisible();

  const layout = await page.evaluate(() => {
    const listbox = document.querySelector('[role="listbox"]')?.getBoundingClientRect();
    const workLabel = [...document.querySelectorAll("label")]
      .find((label) => label.textContent?.includes("Where do you commute to?"))
      ?.getBoundingClientRect();

    return {
      listboxBottom: listbox?.bottom ?? 0,
      workLabelTop: workLabel?.top ?? 0,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });

  expect(layout.overflow).toBeLessThanOrEqual(1);
  expect(layout.workLabelTop).toBeGreaterThan(layout.listboxBottom + 8);
});

test("household counters do not overlap labels or controls", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(700);

  const audit = await page.evaluate(() => {
    const rows = [...document.querySelectorAll("[data-counter-row]")];
    return rows.map((row) => {
      const label = row.querySelector("[data-counter-label]")?.getBoundingClientRect();
      const controls = row.querySelector("[data-counter-controls]")?.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();

      return {
        labelRight: label?.right ?? 0,
        controlsLeft: controls?.left ?? 0,
        controlsRight: controls?.right ?? 0,
        rowRight: rowRect.right,
        rowWidth: rowRect.width,
      };
    });
  });

  expect(audit.length).toBe(3);
  for (const row of audit) {
    expect(row.controlsLeft).toBeGreaterThan(row.labelRight + 8);
    expect(row.controlsRight).toBeLessThanOrEqual(row.rowRight + 1);
    expect(row.rowWidth).toBeGreaterThan(280);
  }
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

test("layout has no horizontal overflow and controls meet touch targets", async ({ page }) => {
  await page.goto("/");
  // The entrance animation scales the card for 600ms; audit final interactive geometry.
  await page.waitForTimeout(700);
  const audit = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    undersizedButtons: [...document.querySelectorAll("button")].filter((button) => {
      const rect = button.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && (rect.width < 44 || rect.height < 44);
    }).length,
  }));
  expect(audit.overflow).toBeLessThanOrEqual(1);
  expect(audit.undersizedButtons).toBe(0);
});

test("onboarding has no serious or critical WCAG violations", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const blocking = results.violations
    .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
    .map((violation) => ({ id: violation.id, impact: violation.impact, help: violation.help }));
  expect(blocking).toEqual([]);
});
