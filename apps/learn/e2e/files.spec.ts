import { expect, type Page } from "@playwright/test";
import { unzipSync, strFromU8 } from "fflate";

import { test } from "./accessibility";
import { button, press } from "./actions";

async function enter(page: Page, where: string) {
  await page.goto("/learn/files");
  await press(page, "残り");
  await expect(page.locator(".pack-list")).not.toContainText("鍵");
  await press(page, "傘の色を書き足す", where);
}
test("practice kit contains real, separate, correctly named text files", async ({ page }) => {
  await enter(page, "Windows");
  const link = page.getByRole("link", { name: "練習用のファイルを受け取る" });
  const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
  const data = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of data) chunks.push(chunk);
  const kit = unzipSync(Buffer.concat(chunks));
  const contents = Object.fromEntries(
    Object.entries(kit).map(([path, bytes]) => [path, strFromU8(bytes).trim()]),
  );
  expect(Object.keys(contents).toSorted()).toEqual(
    [
      "Nyanbit-第1部/ユイさん役.txt",
      "Nyanbit-第1部/練習/相談.txt",
      "Nyanbit-第1部/見本/持ち物.txt",
    ].toSorted(),
  );
  expect(contents["Nyanbit-第1部/見本/持ち物.txt"]).toBe("鍵\n財布\n傘");
  expect(contents["Nyanbit-第1部/練習/相談.txt"]).toBe("持ち物メモを直したいです。\n\n下書き");
  expect(contents["Nyanbit-第1部/ユイさん役.txt"]).toContain("玄関");
  await expect(button(page, "受け取った場所を探す")).toBeVisible();
});
test("screen copy can be changed, undone, saved and compared with the original", async ({
  page,
}) => {
  await enter(page, "この画面で練習する");
  await press(page, "練習", "相談.txt");
  await expect(page.getByRole("status").last()).toContainText("第3章");
  await press(
    page,
    "第1部に戻る",
    "見本",
    "持ち物.txt",
    "コピー",
    "第1部に戻る",
    "練習",
    "貼り付け",
    "コピーを開く",
    "鍵",
  );
  await expect(page.getByRole("status").last()).toContainText("ここは「鍵」");
  await press(page, "傘", "あおい", "変換　スペースキー", "確定　Enter", "直前の入力を取り消す");
  await expect(page.locator(".file-text")).not.toContainText("青い");
  await press(page, "あおい", "変換　スペースキー", "確定　Enter", "保存して閉じる");
  await page.reload();
  await press(page, /練習.*持ち物/);
  await expect(page.locator(".file-text")).toContainText("青い傘");
  await press(page, "ファイルを閉じる");
  await expect(button(page, "違いを答える")).toHaveCount(0);
  await press(page, /見本.*持ち物/);
  await expect(page.locator(".file-text")).not.toContainText("青い");
  await press(page, "ファイルを閉じる", "違いを答える", "見本 / 持ち物.txt");
  await expect(button(page, "ファイルの中身を考える")).toHaveCount(0);
  await press(
    page,
    "練習 / 持ち物.txt",
    "ファイルの中身を考える",
    "これだけでは分からない",
    "持ち物メモに戻る",
    "天気予報",
    "持ち物メモ",
    "持ち物メモで試す",
    "財布と傘",
    "傘　まだ　印を付ける",
    "残り",
  );
  await expect(page.locator(".pack-list")).toHaveText("財布まだ");
  await press(page, "全部", "傘　入れた　印を外す", "残り");
  await expect(page.locator(".pack-list")).toContainText("財布まだ傘まだ");
  await press(
    page,
    "ファイルとメモを比べる",
    "練習 / 持ち物.txt",
    "別の端末で開く場合を見る",
    "同じファイルを同期する",
  );
  await expect(button(page, "第2章を振り返る")).toHaveCount(0);
  await press(page, "別のコピーを作って直す", "第2章を振り返る");
  await expect(page.getByText("教材の画面で練習しました")).toBeVisible();
  await page.getByRole("link", { name: "第3章へ" }).click();
  await expect(page).toHaveURL(/\/learn\/request\/start$/);
});
for (const [os, app, key] of [
  ["Windows", "エクスプローラー", "Ctrl"],
  ["Mac", "Finder", "⌘"],
] as const) {
  test(
    os + " guidance keeps the original intact and never tries to read a PC file",
    async ({ page }) => {
      await enter(page, os);
      await press(page, "すでに受け取っている");
      await expect(page.locator("[data-slot=sheet]")).toContainText(app);
      await press(page, "ファイルを見つけた", "見本と練習が並んでいる");
      await expect(page.locator(".key-action")).toContainText(key);
      await press(
        page,
        "コピーした",
        "二つのファイルが見えた",
        "練習のコピーを開いた",
        "青い傘になった",
        "もう一度「青い傘」にした",
        "保存して閉じた",
        "二つとも開き直した",
      );
      await expect(page.getByText("PCを見て答える")).toBeVisible();
      await expect(page.locator("input[type=file]")).toHaveCount(0);
      await press(page, "ファイルを見直す");
      await page.getByText("PCの操作に困ったら").click();
      await press(page, "PCの作業を休んで画面で練習する", "この画面で練習する");
      await expect(button(page, "見本")).toBeVisible();
    },
  );
}
