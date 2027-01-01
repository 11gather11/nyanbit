import { expect, type Page } from "@playwright/test";

import { test } from "./accessibility";
import { press } from "./actions";

const field = (page: Page, name: string) => page.getByRole("textbox", { name });
const onward = (page: Page) => page.getByRole("link", { name: /^続きから/ });
/** 準備の終わった画面から移る。直に開くと、記録を読む前の画面を見て「出ない」と判断してしまう */
async function openTop(page: Page) {
  await page.goto("/missing");
  await page.getByRole("link", { name: "教材を開く" }).press("Enter");
  await expect(page.getByRole("link", { name: "段階1から歩き始める" })).toBeVisible();
}
const records = (page: Page) => page.evaluate(() => Object.entries(localStorage));

test("a page of one's own is still there after leaving, and after reloading", async ({ page }) => {
  await page.goto("/docs/start/own-page");
  const editor = field(page, "index.html");
  await editor.fill("<h1>旅行に持っていくもの</h1>");
  await page.getByRole("link", { name: /^次のページ/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ファイルとフォルダ");
  await page.goBack();
  await expect(editor).toHaveText("<h1>旅行に持っていくもの</h1>");
  await page.reload();
  await expect(editor).toHaveText("<h1>旅行に持っていくもの</h1>");
  // 戻しただけでは動かさない
  await expect(page.getByText("「動かす」を押すと、ここに結果が出ます。")).toBeVisible();
  await press(page, "動かす");
  await expect(page.frameLocator("iframe[title='結果']").getByRole("heading")).toHaveText(
    "旅行に持っていくもの",
  );
});

test("the same example on another page keeps its own code", async ({ page }) => {
  await page.goto("/docs/start/inside");
  await field(page, "index.html").fill("<h1>書き換えた見出し</h1>");
  await page.goto("/docs/start/ask-ai");
  await press(page, "次へ");
  await page.getByText("コピーする文を全部見る", { exact: true }).click();
  await expect(page.getByText("【index.html】")).toContainText("困りごと受付");
  await expect(page.getByText("【index.html】")).not.toContainText("書き換えた見出し");
});

test("the playground opens the example that was being written", async ({ page }) => {
  await page.goto("/docs/playground");
  await page.getByRole("radio", { name: "まっさら" }).check();
  await field(page, "index.html").fill("<h1>メモ</h1>");
  await page.reload();
  await expect(page.getByRole("radio", { name: "まっさら" })).toBeChecked();
  await expect(field(page, "index.html")).toHaveText("<h1>メモ</h1>");
  await page.getByRole("radio", { name: "数を数える" }).check();
  await expect(field(page, "index.html")).not.toContainText("メモ");
});

test("going back to the example also forgets what was kept", async ({ page }) => {
  await page.goto("/docs/start/own-page");
  const editor = field(page, "index.html");
  await expect(editor).toBeVisible();
  const sample = await editor.innerText();
  await editor.fill("<h1>消すページ</h1>");
  await press(page, "見本に戻す");
  await expect(editor).not.toContainText("消すページ");
  expect(await editor.innerText()).toBe(sample);
  expect(JSON.stringify(await records(page))).not.toContain("消すページ");
  await page.reload();
  await expect(editor).toBeVisible();
  expect(await editor.innerText()).toBe(sample);
});

test("each exercise keeps its own code, and starts over alone", async ({ page }) => {
  await page.goto("/docs/drills/objects");
  const exercises = page.locator("section", {
    has: page.getByRole("button", { name: "最初に戻す" }),
  });
  const first = exercises.nth(0);
  const second = exercises.nth(1);
  await first.getByRole("textbox").fill("// 1問目の途中");
  await second.getByRole("textbox").fill("// 2問目の途中");
  await page.reload();
  await expect(first.getByRole("textbox")).toHaveText("// 1問目の途中");
  await expect(second.getByRole("textbox")).toHaveText("// 2問目の途中");
  await first.getByRole("button", { name: "最初に戻す" }).press("Enter");
  await expect(first.getByRole("textbox")).toContainText("function");
  await page.reload();
  await expect(first.getByRole("textbox")).toContainText("function");
  await expect(second.getByRole("textbox")).toHaveText("// 2問目の途中");
});

test("code written in another tab is not overwritten by the older one", async ({
  page,
  context,
}) => {
  await page.goto("/docs/start/own-page");
  await field(page, "index.html").fill("<h1>古いほう</h1>");
  const other = await context.newPage();
  await other.goto("/docs/start/own-page");
  await field(other, "index.html").fill("<h1>新しいほう</h1>");
  await expect(field(page, "index.html")).toHaveText("<h1>新しいほう</h1>");
});

test("broken records are ignored, and writing works again", async ({ page }) => {
  await page.goto("/docs/playground");
  const editor = field(page, "index.html");
  await editor.fill("<h1>壊れる前</h1>");
  await page.evaluate(() => {
    for (const key of Object.keys(localStorage)) localStorage.setItem(key, '{"index.html":1');
  });
  await openTop(page);
  await expect(onward(page)).toHaveCount(0);
  await page.goto("/docs/playground");
  await expect(editor).toContainText("<h1>");
  await expect(editor).not.toContainText("壊れる前");
  await editor.fill("<h1>書き直した</h1>");
  await page.reload();
  await expect(editor).toHaveText("<h1>書き直した</h1>");
});

test("a browser that keeps nothing can still be used", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("止められた", "SecurityError");
      },
    });
  });
  await page.goto("/docs/start/own-page");
  const editor = field(page, "index.html");
  await editor.fill("<h1>残らないページ</h1>");
  await press(page, "動かす");
  await expect(page.frameLocator("iframe[title='結果']").getByRole("heading")).toHaveText(
    "残らないページ",
  );
  await press(page, "見本に戻す");
  await expect(editor).not.toContainText("残らないページ");
});

test("a full browser keeps the newest code until the page is closed", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("いっぱい", "QuotaExceededError");
    };
  });
  await page.goto("/docs/start/own-page");
  const editor = field(page, "index.html");
  await editor.fill("<h1>入りきらないページ</h1>");
  await page.getByRole("link", { name: /^次のページ/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ファイルとフォルダ");
  await page.goBack();
  await expect(editor).toHaveText("<h1>入りきらないページ</h1>");
});

test("the top page leads back to the last page that was open", async ({ page }) => {
  await page.goto("/docs/start/own-page");
  await expect(field(page, "index.html")).toBeVisible();
  await page.goto("/");
  await expect(onward(page)).toContainText("自分のページを1つ作る");
  await expect(onward(page)).toBeInViewport({ ratio: 1 });
  await onward(page).press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("自分のページを1つ作る");
});

test("the first visit offers only the start", async ({ page }) => {
  await openTop(page);
  await expect(page.getByText("登録も準備も要りません。")).toBeVisible();
  await expect(onward(page)).toHaveCount(0);
});

test("a page that no longer exists is forgotten once it is not found", async ({ page }) => {
  await page.goto("/docs/start/own-page");
  await expect(field(page, "index.html")).toBeVisible();
  await page.evaluate(() =>
    localStorage.setItem(
      "tsukurimichi:last",
      JSON.stringify({ url: "/docs/start/gone", title: "なくなったページ" }),
    ),
  );
  await page.goto("/");
  await onward(page).press("Enter");
  await expect(page.getByRole("heading", { name: "ページが見つかりません" })).toBeVisible();
  await page.getByRole("link", { name: "教材を開く" }).press("Enter");
  await expect(page.getByText("登録も準備も要りません。")).toBeVisible();
  await expect(onward(page)).toHaveCount(0);
});
