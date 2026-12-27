import { expect } from "@playwright/test";

import { forEachInOrder } from "../../../scripts/in-order.ts";
import { inspect, test } from "./accessibility";
import { press } from "./actions";

test("every page listed in the contents opens and can be read on a phone", async ({ page }) => {
  await page.goto("/docs");
  await page.getByRole("button", { name: "目次を開く" }).press("Enter");
  const paths = await page
    .locator("a[href^='/docs']")
    .evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute("href") ?? ""))]);
  expect(paths.length).toBeGreaterThan(5);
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

test("a card that leads to a chapter holds no other control", async ({ page }) => {
  await page.goto("/docs");
  const card = page.getByRole("article").getByRole("link", { name: /第1章/ });
  await expect(card).toContainText("AI");
  await expect(card.getByRole("button")).toHaveCount(0);
});

test("an unfamiliar word explains itself where it appears", async ({ page }) => {
  await page.goto("/docs/chapter-1/how-it-chooses");
  const explanation = page.getByRole("dialog", { name: "条件" });
  const word = page.getByRole("button", { name: "条件", exact: true }).first();
  // React が部品を受け持つ前にフォーカスすると、その合図は届かずに消える
  await expect
    .poll(() => word.evaluate((node) => Object.keys(node).some((key) => key.startsWith("__react"))))
    .toBe(true);
  await word.focus();
  await expect(explanation).toContainText("答えが決まる問い");
  await inspect(page);
  await page.keyboard.press("Escape");
  await expect(explanation).toBeHidden();
  await word.hover();
  await explanation.getByRole("link", { name: "詳しく見る" }).click();
  await expect(page).toHaveURL(/\/docs\/glossary#condition$/);
});

test("search finds a page by a word in its text", async ({ page }) => {
  await page.goto("/docs");
  await page.getByRole("button", { name: "検索を開く" }).first().press("Enter");
  await page.getByRole("dialog").getByRole("combobox").fill("ハンカチ");
  await page
    .getByRole("option", { name: /条件を変えて試す/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/docs\/chapter-1\/try/);
});

test("chapter 1: looking at the setting hides the handkerchief, looking at the name does not", async ({
  page,
}) => {
  await page.goto("/docs/chapter-1/try");
  const result = page.getByText(/^明日のメモに出る物/);
  await expect(result).toHaveText("明日のメモに出る物：鍵、財布、ハンカチ");
  await page.getByRole("radio", { name: "設定が「毎日」と同じ" }).check();
  await expect(result).toHaveText("明日のメモに出る物：鍵、財布");
  await press(page, /^ハンカチの設定/);
  await expect(result).toHaveText("明日のメモに出る物：鍵、財布、ハンカチ");
});

test("a quoted request is upright, because slanted Japanese is hard to read", async ({ page }) => {
  await page.goto("/docs/chapter-1/ask-ai");
  await expect(page.locator("blockquote").first()).toHaveCSS("font-style", "normal");
});
