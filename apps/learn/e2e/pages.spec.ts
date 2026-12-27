import { expect } from "@playwright/test";

import { forEachInOrder } from "../../../scripts/in-order.ts";
import { inspect, test } from "./accessibility";
import { button, press } from "./actions";

test("the address and browser history follow pages, not individual choices", async ({ page }) => {
  await page.goto("/learn/tomorrow");
  await expect(page).toHaveURL(/\/learn\/tomorrow\/memo$/);
  await press(page, "AIに直してもらう", "返した本を、明日の持ち物から消して");
  await expect(page).toHaveURL(/\/learn\/tomorrow\/reply$/);
  await press(page, "item.name !== '本'");
  await expect(page).toHaveURL(/\/learn\/tomorrow\/reply$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/learn\/tomorrow\/ask$/);
  await expect(page.getByText("送る文を選んでください")).toBeVisible();
  await expect(page.locator("h1")).toBeFocused();
  await page.goForward();
  await expect(page.getByText("AIの返事（見本）")).toBeVisible();
  await page.reload();
  await expect(page.getByText("AIの返事（見本）")).toBeVisible();
  await press(page, "ひとつ戻る");
  await expect(page).toHaveURL(/\/learn\/tomorrow\/ask$/);
  await page.goto("/learn/tomorrow");
  await expect(page).toHaveURL(/\/learn\/tomorrow\/ask$/);
});

test("a newcomer starts chapter 1 from the top page, and a returning person continues", async ({
  page,
}) => {
  await page.goto("/");
  const start = page.getByRole("link", { name: "第1章を始める" });
  await expect(start).toBeInViewport({ ratio: 1 });
  await inspect(page);
  await start.press("Enter");
  await press(page, "AIに直してもらう");
  await page.getByRole("link", { name: "Nyanbit" }).press("Enter");
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: "第1章の続きから" }).press("Enter");
  await expect(page).toHaveURL(/\/learn\/tomorrow\/ask$/);
});

test("the top page leads to the pages to read", async ({ page }) => {
  await page.goto("/");
  const read = page.getByRole("link", { name: "教材を読む" });
  await expect(read).toBeInViewport({ ratio: 1 });
  await read.press("Enter");
  await expect(page).toHaveURL(/\/docs\/chapter-1$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("返した本がメモに残っている");
});

test("the course page opens finished chapters and only names the planned ones", async ({
  page,
}) => {
  const response = await page.goto("/course");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("学習内容 · Nyanbit");
  await expect(page.getByRole("navigation").getByRole("link")).toHaveCount(4);
  await expect(page.getByRole("listitem")).toHaveCount(18);
  await expect(page.getByRole("listitem").last()).toContainText("22");
  await expect(page.getByRole("listitem").getByRole("link")).toHaveCount(6);
  await page.getByRole("link", { name: "次の日に使って、一か所直す" }).press("Enter");
  await expect(page).toHaveURL(/\/docs\/chapter-10$/);
  await page.goBack();
  await page.getByRole("link", { name: /使う人に聞いて直す/ }).press("Enter");
  await expect(page).toHaveURL(/\/learn\/request\/start$/);
});

test("a link with no experiment cannot manufacture the conclusion", async ({ page }) => {
  await page.goto("/learn/tomorrow/end");
  await expect(button(page, "AIに直してもらう")).toBeVisible();
  await expect(page).toHaveURL(/\/learn\/tomorrow\/memo$/);
  await press(page, "AIに直してもらう");
  await press(page, "もくじ", "今の章を最初から", "第1章をやり直す");
  await expect(page).toHaveURL(/\/learn\/tomorrow\/memo$/);
  await page.goBack();
  await expect(button(page, "AIに直してもらう")).toBeVisible();
  await expect(page).toHaveURL(/\/learn\/tomorrow\/memo$/);
});

test("the table of contents links to separate chapters, and Back restores the page", async ({
  page,
}) => {
  await page.goto("/learn/files");
  await press(page, "残り", "傘の色を書き足す");
  await expect(page).toHaveURL(/\/learn\/files\/device$/);
  await press(page, "もくじ");
  await page.getByRole("link", { name: /使う人に聞いて直す/ }).press("Enter");
  await expect(page).toHaveURL(/\/learn\/request\/start$/);
  await page.goBack();
  await expect(page.getByText("どこで練習しますか？")).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL(/\/learn\/request\/start$/);
});

test("unknown chapters and scenes return a useful 404 page", async ({ page }) => {
  await forEachInOrder(["/learn/missing", "/learn/files/unknown", "/ja/first/"], async (path) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "ページが見つかりません" })).toBeVisible();
    await expect(page.getByRole("link", { name: "教材を開く" })).toHaveAttribute("href", "/");
  });
});

test("reopen a saved page after a chapter fails to download", async ({ page }) => {
  await page.goto("/learn/tomorrow");
  await press(page, "AIに直してもらう");
  await expect(page).toHaveURL(/\/learn\/tomorrow\/ask$/);
  await page.route("**/assets/*.js", (route) => route.abort());
  await press(page, "もくじ");
  await page.getByRole("link", { name: /PCでファイルを扱う/ }).click();
  await expect(page.getByRole("heading", { name: "教材を開けませんでした" })).toBeVisible();
  await inspect(page);
  await page.unroute("**/assets/*.js");
  await page.getByRole("link", { name: "教材を開き直す" }).click();
  await page.getByRole("link", { name: "第1章の続きから" }).click();
  await expect(page.getByText("送る文を選んでください")).toBeVisible();
  await press(page, "もくじ");
  await page.getByRole("link", { name: /PCでファイルを扱う/ }).click();
  await expect(page).toHaveURL(/\/learn\/files\/start$/);
});
