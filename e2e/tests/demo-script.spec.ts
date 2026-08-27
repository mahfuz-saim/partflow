import { test, expect, request } from "@playwright/test";

test.beforeEach(async () => {
  // Reset demo data via API
  const ctx = await request.newContext({ baseURL: "http://127.0.0.1:8000" });
  const res = await ctx.post("/api/demo/reset");
  expect(res.ok()).toBeTruthy();
  await ctx.dispose();
});

test("demo script: thermostat updates van + job + invoice; who-has and reset", async ({ page }) => {
  // Beat 1 — Office home
  await page.goto("/");
  await expect(page.getByText("Today")).toBeVisible();
  await expect(page.getByText(/VAN-12.*Mike/i)).toBeVisible();
  await expect(page.getByText("2 low").first()).toBeVisible();

  // Beat 2 — Van detail
  await page.goto("/vans/VAN-12");
  await expect(page.getByText("VAN-12 · Mike")).toBeVisible();
  await expect(page.getByText("Thermostat").first()).toBeVisible();
  const thermoRow = page.locator("text=Thermostat").first().locator("..").locator("..");
  await expect(thermoRow).toContainText("Qty 8");

  // Beat 3 — Job detail
  await page.goto("/jobs/WO-19482");
  await expect(page.getByText("Fryer #17").first()).toBeVisible();
  await expect(page.getByText("FP17-88421")).toBeVisible();

  // Beat 4 — Tech phone
  await page.goto("/tech");
  await expect(page.getByRole("button", { name: /Complete job/i })).toBeDisabled();
  await page.getByRole("button", { name: /Used a part/i }).click();
  await page.getByRole("button", { name: /Thermostat/i }).first().click();
  await expect(page.getByRole("button", { name: /Complete job/i })).toBeEnabled();
  await page.getByRole("button", { name: /Complete job/i }).click();

  // Beat 5 — Back to office, verify chain
  await page.goto("/vans/VAN-12");
  await expect(page.locator("text=Thermostat").first().locator("..").locator("..")).toContainText("Qty 7");

  await page.goto("/jobs/WO-19482");
  await expect(page.locator("text=Thermostat × 1")).toBeVisible();

  await page.goto("/jobs/WO-19482/invoice");
  await expect(page.locator("text=Thermostat × 1")).toBeVisible();
  await expect(page.locator("text=$336.5")).toBeVisible();

  // Beat 6 — Who has harvest board
  await page.goto("/who-has?part=harvest-board");
  await expect(page.getByText("Harvest board")).toBeVisible();
  await expect(page.getByText(/VAN-21.*David/i)).toBeVisible();
  await expect(page.getByText("Mike")).toHaveCount(0); // Mike not on van-12 / David has it

  // Reset restores thermostat
  const ctx = await request.newContext({ baseURL: "http://127.0.0.1:8000" });
  await ctx.post("/api/demo/reset");
  await ctx.dispose();

  await page.goto("/vans/VAN-12");
  await expect(page.locator("text=Thermostat").first().locator("..").locator("..")).toContainText("Qty 8");
});
