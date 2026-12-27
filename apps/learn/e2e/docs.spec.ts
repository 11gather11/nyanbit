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
  // 二人で練習するときだけ渡すページなので、目次には出さない
  paths.push("/docs/listening/yui");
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
  const card = page.getByRole("article").getByRole("link", { name: /^1\. / });
  await expect(card).toContainText("AI");
  await expect(card.getByRole("button")).toHaveCount(0);
});

test("an unfamiliar word explains itself where it appears", async ({ page }) => {
  await page.goto("/docs/suggestions/how-it-chooses");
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
  await expect(page).toHaveURL(/\/docs\/suggestions\/try/);
});

test("suggestions: looking at the setting hides the handkerchief, looking at the name does not", async ({
  page,
}) => {
  await page.goto("/docs/suggestions/try");
  const result = page.getByText(/^明日のメモに出る物/);
  await expect(result).toHaveText("明日のメモに出る物：鍵、財布、ハンカチ");
  await page.getByRole("radio", { name: "設定が「毎日」と同じ" }).check();
  await expect(result).toHaveText("明日のメモに出る物：鍵、財布");
  await press(page, /^ハンカチの設定/);
  await expect(result).toHaveText("明日のメモに出る物：鍵、財布、ハンカチ");
});

test("files: only the saved copy keeps the blue umbrella", async ({ page }) => {
  await page.goto("/docs/files/try");
  const practice = page.getByRole("region", { name: "コピーを直して保存する" });
  const row = (path: string) => practice.getByRole("row", { name: new RegExp(`^${path}`) });
  await press(page, "「傘」を「青い傘」に書き換える", "保存せずに開き直す");
  await expect(practice.getByText("保存した内容と同じです")).toBeVisible();
  await expect(row("練習")).toContainText("鍵、財布、傘");
  await press(page, "「傘」を「青い傘」に書き換える", "保存する");
  await expect(row("練習")).toContainText("鍵、財布、青い傘");
  await expect(row("見本")).toContainText("鍵、財布、傘");
});

test("listening: the two fixes differ only on the second screen", async ({ page }) => {
  await page.goto("/docs/listening/try");
  const practice = page.getByRole("region", { name: "2つの直し方を試す" });
  await practice.getByRole("checkbox", { name: "傘を入れた" }).check();
  await expect(practice.getByRole("listitem")).toHaveText(["財布まだ", "財布まだ"]);
  await practice.getByRole("radio", { name: "全部" }).check();
  const umbrellas = practice.getByRole("listitem").filter({ hasText: "傘" });
  await expect(umbrellas).toHaveText(["傘✓ 入れた"]);
  await practice.getByRole("checkbox", { name: "傘を入れた" }).uncheck();
  await expect(umbrellas).toHaveText(["傘まだ"]);
  await press(page, "最初に戻す");
  await expect(umbrellas).toHaveCount(2);
});

test("running: a stopped server leaves the page until it is reloaded", async ({ page }) => {
  await page.goto("/docs/running/stop");
  const screen = page
    .getByRole("region", { name: "画面の中のPCで試す" })
    .getByRole("status")
    .first();
  await press(page, "npm run dev を実行する", "URLを開く");
  await expect(screen).toContainText("明日の持ち物");
  await press(page, "サーバーを止める");
  await expect(screen).toContainText("明日の持ち物");
  await press(page, "再読み込みする");
  await expect(screen).toHaveText("このサイトにアクセスできません");
});

test("the practice files can be downloaded from the pages", async ({ page }) => {
  await page.goto("/docs/files/copy");
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "練習用のファイルをダウンロードする" }).click();
  expect((await download).suggestedFilename()).toBe("nyanbit-files.zip");
});

test("history: a commit takes only the chosen change, and the other can be undone", async ({
  page,
}) => {
  await page.goto("/docs/history/commit");
  const files = page.getByText(/^見出し：/);
  await press(page, "index.htmlをステージに入れる", "コミットする");
  await expect(files).toHaveText("見出し：明日のかばん　／　色：茶色");
  await press(page, "style.cssを元に戻す");
  await expect(files).toHaveText("見出し：明日のかばん　／　色：緑");
});

test("a quoted request is upright, because slanted Japanese is hard to read", async ({ page }) => {
  await page.goto("/docs/suggestions/ask-ai");
  await expect(page.locator("blockquote").first()).toHaveCSS("font-style", "normal");
});
