import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mock, london, weather } from "./mock.js";
async function scan(page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    violations.map((v) => [
      v.id,
      v.nodes.map((n) => [n.target, n.failureSummary]),
    ]),
  ).toEqual([]);
}
test("keyboard, validation, unavailable service and recovery", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  for (const selector of ["#city", "button[type=submit]"]) {
    const box = await page.locator(selector).boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
  await scan(page);
  const input = page.locator("#city");
  const error = page.locator("#error");
  await input.press("Enter");
  await expect(error).not.toBeEmpty();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await mock(page);
  await input.fill("Unknown");
  await input.press("Enter");
  await expect(error).toContainText("No cities found");
  await scan(page);
  await input.fill("London");
  await input.press("Enter");
  await expect(page.locator("#retry")).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.locator("#retry")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(input).toBeFocused();
  await expect(page.locator("#results")).toContainText("London");
});
test("forecast reflows across themes and viewport sizes", async ({ page }) => {
  await mock(page, true);
  await page.goto("./");
  await page.locator("#city").fill("London");
  await page.keyboard.press("Enter");
  await expect(page.locator("#results")).toContainText("London");
  await expect(page.locator(".current p")).toContainText("Updated 12:45 PM");
  await expect(page.locator(".current svg.icon")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  await expect(page.locator(".current .condition")).toHaveText("Partly cloudy");
  await expect(page.locator(".hours li")).toHaveCount(8);
  await expect(page.locator(".days li")).toHaveCount(5);
  for (const width of [320, 375, 768, 1024, 1140, 1440]) {
    await page.setViewportSize({ width, height: width === 1024 ? 600 : 900 });
    if ([320, 1440].includes(width)) {
      for (const colorScheme of ["dark", "light"]) {
        await page.emulateMedia({ colorScheme });
        await scan(page);
      }
    }
    const metrics = await page.locator("#results > dl").boundingBox();
    if (width === 375) {
      const days = await page.locator(".days").boundingBox();
      expect(metrics.y).toBeGreaterThanOrEqual(days.y + days.height);
    }
    if (width === 1140) {
      const current = await page.locator(".current").boundingBox();
      expect(metrics.x).toBeGreaterThanOrEqual(current.x + current.width);
      expect(metrics.y).toBeLessThan(current.y + current.height);
    }

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 568, height: 320 });
  const hourly = page.locator(".scroll");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(hourly).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() => hourly.evaluate((node) => node.scrollLeft))
    .toBeGreaterThan(0);
  await page.keyboard.press("Tab");
  await expect(page.locator("#provider")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(hourly).toBeFocused();
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  await page.setViewportSize({ width: 320, height: 640 });
  const day = page.locator(".days li").first();
  const condition = await day.locator(".condition").boundingBox();
  const range = await day.locator(".range").boundingBox();
  expect(range.y).toBeGreaterThanOrEqual(condition.y + condition.height);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
test("editing cancels a loading search", async ({ page }) => {
  await page.route("**/api/locations?*", async (route) => {
    await expect(page.locator("#status")).toContainText("Loading");
    await page.locator("#city").fill("Tokyo");
    await route.fulfill({ json: [] });
  });
  await page.goto("./");
  await page.locator("#city").fill("Paris");
  await page.keyboard.press("Enter");
  await expect(page.locator("#city")).toHaveValue("Tokyo");
  await expect(page.locator("#results")).toHaveAttribute("aria-busy", "false");
  await expect(page.locator("#error")).toBeEmpty();
});

test("keyboard selection requests the chosen city and shows only available days", async ({
  page,
}) => {
  const short = structuredClone(weather);
  short.forecast.forecastday.length = 3;
  await page.route("**/api/locations?*", (route) =>
    route.fulfill({
      json: [
        { id: 456, name: "London", region: "Ontario", country: "Canada" },
        london,
      ],
    }),
  );
  await page.route("**/api/forecast/123", (route) =>
    route.fulfill({ json: short }),
  );
  await page.goto("./");
  const input = page.locator("#city");
  await input.fill("London");
  await input.press("Enter");
  await expect(page.getByRole("status")).toContainText("Choose a location");
  await scan(page);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /Ontario/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: /United Kingdom/ }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("United Kingdom");
  await expect(input).toBeFocused();
  await expect(page.locator(".days li")).toHaveCount(3);
  await expect(page.locator("#results")).not.toContainText(/five-day|5-day/i);
});

test("long place names wrap and partial results survive the next failed search", async ({
  page,
}) => {
  const name = "Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch";
  const partial = structuredClone(weather);
  delete partial.current.wind_mph;
  await page.route("**/api/locations?*", (route) =>
    route.request().url().includes("Paris")
      ? route.abort()
      : route.fulfill({ json: [{ ...london, name }] }),
  );
  await page.route("**/api/forecast/123", (route) =>
    route.fulfill({ json: partial }),
  );
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const input = page.locator("#city");
  await input.fill(name);
  await input.press("Enter");
  await expect(page.locator(".current")).toContainText(name);
  const metrics = page.locator("#results > dl");
  await expect(metrics).toContainText("Unavailable");
  await expect(metrics).toContainText("0 in");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await input.fill("Paris");
  await input.press("Enter");
  await expect(page.getByRole("alert")).toContainText(
    "Showing previous results",
  );
  await expect(page.locator(".current")).toContainText(name);
  await expect(page.locator("#retry")).toBeVisible();
});
