import { expect } from "@playwright/test";
import { unzipSync } from "fflate";

import { test } from "./accessibility";
import { button, press } from "./actions";

test("on the screen, a saved change needs a reload, and a stopped server leaves the old page", async ({
  page,
}) => {
  await page.goto("/learn/run");
  await press(page, "この画面で練習する", "index.html");
  await expect(button(page, "サーバーを動かす")).toHaveCount(0);
  await press(page, "server.js", "サーバーを動かす", "npm run dev を実行する", "URLを開いてみる");
  await press(page, "このURLを開く", "このURLについて考える", "友人のスマホでは開けない");
  await press(page, "見出しを変えてみる", "「わたしの持ち物」に書き換える");
  await expect(button(page, "保存した。画面を見る")).toHaveCount(0);
  await press(page, "保存する");
  await expect(button(page, "再読み込みする")).toHaveCount(0);
  const browser = page.getByRole("region", { name: "ブラウザ" });
  await expect(browser).toContainText("明日の持ち物");
  await press(page, "保存した。画面を見る", "もう一度保存する");
  await expect(button(page, "再読み込みする")).toHaveCount(0);
  await press(page, "ブラウザで再読み込みする", "再読み込みする", "再読み込みする");
  await expect(browser).toContainText("わたしの持ち物");
  await press(page, "サーバーを止める", "Ctrl + C で止める");
  await expect(browser).toContainText("わたしの持ち物");
  await press(page, "ブラウザの画面を見る", "再読み込みして確かめる", "もう一度動かす");
  await expect(browser).toContainText("アクセスできません");
  await page.reload();
  await press(page, "npm run dev を実行する", "再読み込みする");
  await expect(browser).toContainText("わたしの持ち物");
  await press(page, "第4章を振り返る");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("第4章はここまでです");
});

for (const [os, stop] of [
  ["Windows", "Ctrl"],
  ["Mac", "control"],
] as const) {
  test(`${os} guidance names its own keys and can switch to the screen`, async ({ page }) => {
    await page.goto("/learn/run");
    await press(page, os, "二つとも用意できた", "中のファイルが見えた", "package.jsonを開いた");
    await press(page, "server.js", "サーバーを動かす", "URLが出た", "ハンカチは出なかった");
    await press(page, "友人のスマホでは開けない", "見出しを変えてみる", "保存した。画面を見る");
    await press(page, "ブラウザで再読み込みする", "再読み込みする", "見出しが変わった");
    await expect(page.locator("kbd").first()).toHaveText(stop);
    await page.getByText("PCの操作に困ったら").click();
    await press(page, "PCの作業を休んで、画面の中で練習する", "Ctrl + C で止める");
    await expect(button(page, "ブラウザの画面を見る")).toBeVisible();
    await page.goto("/learn/run/open");
    await expect(page.getByText("どこで練習しますか？")).toBeVisible();
  });
}

test("the practice app arrives as one folder with everything it needs", async ({ request }) => {
  const response = await request.get("/part-2.zip");
  expect(response.status()).toBe(200);
  expect(Object.keys(unzipSync(await response.body())).toSorted()).toEqual(
    ["index.html", "memo.js", "package.json", "server.js", "style.css"].map(
      (file) => "nyanbit-memo/" + file,
    ),
  );
});
