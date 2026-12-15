import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mock } from "./mock.js";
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
  await page.goto("./");
  await scan(page);
  const input = page.locator("#city");
  const error = page.locator("#error");
  await input.press("Enter");
  await expect(error).not.toBeEmpty();
  await mock(page);
  await input.fill("Unknown");
  await input.press("Enter");
  await expect(error).not.toBeEmpty();
  await scan(page);
  await input.fill("London");
  await input.press("Enter");
  await expect(page.locator("#retry")).toBeVisible();
  await page.locator("#retry").click();
  await expect(page.locator("#results")).toContainText("London");
});
test("forecast reflows across themes and viewport sizes", async ({ page }) => {
  await mock(page, true);
  await page.goto("./");
  await page.locator("#city").fill("London");
  await page.keyboard.press("Enter");
  await expect(page.locator("#results")).toContainText("London");
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: width === 1024 ? 600 : 900 });
    await page.emulateMedia({ colorScheme: width === 320 ? "dark" : "light" });
    if ([320, 1440].includes(width)) await scan(page);
    if (process.env.CAPTURE && [375, 1440].includes(width))
      await page.screenshot({ path: "docs/" + width + ".png", fullPage: true });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  await page.setViewportSize({ width: 320, height: 640 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
