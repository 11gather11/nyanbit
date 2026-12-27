import { expect } from "@playwright/test";

import { forEachInOrder } from "../../../scripts/in-order.ts";
import { inspect, test } from "./accessibility";

test("every page listed in the contents opens and can be read on a phone", async ({ page }) => {
  await page.goto("/docs");
  await page.getByRole("button", { name: "目次を開く" }).press("Enter");
  const paths = await page
    .locator("a[href^='/docs']")
    .evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute("href") ?? ""))]);
  expect(paths.length).toBeGreaterThan(2);
  await forEachInOrder(paths, async (path) => {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      path,
    ).toBe(true);
    await inspect(page);
  });
});

test("an address outside the contents returns 404", async ({ page }) => {
  expect((await page.goto("/docs/missing"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "ページが見つかりません" })).toBeVisible();
});

test("an unfamiliar word explains itself where it appears", async ({ page }) => {
  await page.goto("/docs/playground");
  const explanation = page.getByRole("dialog", { name: "AI" });
  const word = page.getByRole("button", { name: "AI", exact: true }).first();
  // React が部品を受け持つ前にフォーカスすると、その合図は届かずに消える
  await expect
    .poll(() => word.evaluate((node) => Object.keys(node).some((key) => key.startsWith("__react"))))
    .toBe(true);
  await word.focus();
  await expect(explanation).toContainText("コンピューターにさせる技術");
  await inspect(page);
  await page.keyboard.press("Escape");
  await expect(explanation).toBeHidden();
  await word.hover();
  await explanation.getByRole("link", { name: "詳しく見る" }).click();
  await expect(page).toHaveURL(/\/docs\/glossary#ai$/);
});

test("search finds a page by a word in its text", async ({ page }) => {
  await page.goto("/docs");
  await page.getByRole("button", { name: "検索を開く" }).first().press("Enter");
  await page.getByRole("dialog").getByRole("combobox").fill("インターネット");
  await page
    .getByRole("option", { name: /コードを書く広場/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/docs\/playground/);
});
