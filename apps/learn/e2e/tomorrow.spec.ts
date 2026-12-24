import { expect, type Page } from "@playwright/test";

import { test } from "./accessibility";
import { button, press } from "./actions";

const memo = (page: Page) => page.locator(".memo-row");
const leftOut = (page: Page) => page.locator(".left-out b");
const naming = "返した本を、明日の持ち物から消して";
const everyday = "明日は、毎日使う物だけ出して";

test("requests that name items fail on the next item, and naming the setting fixes the memo", async ({
  page,
}) => {
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(request.url());
  });
  await page.goto("/");
  await expect(memo(page)).toHaveText(["鍵毎日", "財布毎日", "本今日だけ"]);
  await press(page, "AIに直してもらう", naming);
  await expect(button(page, "コピーで動かす")).toHaveCount(0);
  await press(page, "item.name !== '本'");
  await expect(page.locator(".message")).toBeFocused();
  await expect(page.getByRole("status")).toContainText("名前が「本」ではない物を出す");
  await press(page, "コピーで動かす");
  await expect(leftOut(page)).toHaveText(["本"]);
  await press(page, "ハンカチを足して試す", "出ない");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ハンカチが出てしまいました");
  await expect(page.getByText("あなたの予想：出ない")).toBeVisible();
  await expect(leftOut(page)).toHaveText(["本"]);
  await press(
    page,
    "AIに伝える",
    "ハンカチも消して",
    /item\.name !== 'ハンカチ'/,
    "コピーで動かす",
  );
  await press(page, "出ない");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("傘が出てしまいました");
  await page.reload();
  await press(page, "AIに伝える", "名前に関係なく、「毎日」の物だけ出して");
  await press(page, "item.when === '毎日'", "コピーで動かす", "出ない");
  await expect(leftOut(page)).toHaveText(["本", "傘"]);
  await press(page, "「毎日」に変えて試す");
  await expect(leftOut(page)).toHaveText(["本"]);
  await press(page, "使うかどうか決める", "元のメモに使う");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("明日のメモが直りました");
  await expect(leftOut(page)).toHaveText(["本"]);
  await expect(page.locator(".your-line p")).toHaveText([
    naming,
    "ハンカチも消して",
    "名前に関係なく、「毎日」の物だけ出して",
  ]);
  await press(page, "ひとつ戻る", "まだ使わない");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("元のメモはそのままです");
  await expect(leftOut(page)).toHaveCount(0);
  expect(posts).toEqual([]);
});

test("a first request about the setting works at once, and another request replaces it", async ({
  page,
}) => {
  await page.goto("/");
  await press(page, "AIに直してもらう", everyday, "item.when === '毎日'", "コピーで動かす");
  await press(page, "ハンカチを足して試す", "分からない");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ハンカチは出ませんでした");
  await press(page, "「毎日」に変えて試す", "使うかどうか決める", "元のメモに使う");
  await expect(page.locator(".your-line")).toHaveCount(1);
  await press(page, "もくじ", "今の章を最初から", "第1章をやり直す", "AIに直してもらう", naming);
  await press(page, "item.name !== '本'", "コピーで動かす", "ハンカチを足して試す", "出る");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ハンカチが出てしまいました");
});

test("in the free trial the person finds the wrong result before asking the AI", async ({
  page,
}) => {
  await page.goto("/");
  await press(page, "AIに直してもらう", everyday, "item.when === '毎日'", "コピーで動かす");
  await press(page, "ハンカチを足して試す", "出ない", "「毎日」に変えて試す", "使うかどうか決める");
  await press(page, "元のメモに使う", "自分で困る物を探す", "鍵は明日出る");
  await expect(page.getByRole("status")).toContainText("合っています");
  await expect(page.getByRole("heading", { name: "AIに頼む" })).toHaveCount(0);
  await press(page, "手紙");
  await expect(page.locator(".lab-row").last()).toContainText("'手紙' !== '本'　当てはまる");
  await press(page, "手紙は明日出る");
  await expect(page.getByRole("status")).toContainText("「今日だけ」なのに、明日出ます");
  await press(page, "手紙も消して", "ハンカチ", "ハンカチは明日出る");
  await expect(button(page, "コピーに入れて試す")).toHaveCount(0);
  await expect(button(page, "ハンカチも消して")).toBeVisible();
  await press(
    page,
    "手紙は明日出る",
    "手紙も消して",
    "コピーに入れて試す",
    "手紙は明日出ない",
    "傘",
    "傘は明日出る",
  );
  await press(page, "名前に関係なく、「毎日」の物だけ出して", "コピーに入れて試す");
  await expect(button(page, "手紙は明日出ない")).toBeVisible();
  await press(page, "手紙の設定　今日だけ");
  await expect(button(page, "手紙は明日出る")).toBeVisible();
  await press(page, "本の設定　今日だけ", "本は明日出る", "第1章を振り返る");
  await expect(page.getByRole("link", { name: "第2章へ" })).toBeVisible();
});

test("same-place double taps advance only once and the first action fits a small phone", async ({
  browser,
}) => {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true });
  await page.goto("/");
  await expect(button(page, "AIに直してもらう")).toBeInViewport({ ratio: 1 });
  await button(page, "AIに直してもらう").dblclick();
  await expect(page).toHaveURL(/\/learn\/tomorrow\/ask$/);
  await button(page, naming).tap();
  await expect(page).toHaveURL(/\/learn\/tomorrow\/reply$/);
  await page.close();
});
