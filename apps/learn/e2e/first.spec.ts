import { expect } from "@playwright/test";

import { inspect, test } from "./accessibility";
import { press } from "./actions";

const done = "✓ できました。";

test("the page read on a phone hands over to the next one on the computer", async ({ page }) => {
  await page.goto("/docs/start");
  await expect(page.getByText("tsukurimichi.11gather11.workers.dev")).toBeVisible();
  await page.getByRole("link", { name: "次のページ「押す、動かす」" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("押す、動かす");
});

test("pressing twice finishes a ticket, and the bottom of the page answers", async ({ page }) => {
  await page.goto("/docs/start/press");
  const practice = page.getByRole("region", { name: "押す練習" });
  await press(page, /^プリンターから紙が出ない/);
  await expect(practice.getByRole("status")).toContainText("もう1回押してください");
  await press(page, /^プリンターから紙が出ない/);
  await expect(practice.getByRole("status")).toContainText("できました");
  await press(page, "ここまで来た");
  await expect(
    page.getByRole("region", { name: "下まで動かす練習" }).getByRole("status"),
  ).toHaveText(done);
});

test("a field says which key to press when the letters are of the wrong kind", async ({ page }) => {
  await page.goto("/docs/start/type");
  const english = page.getByRole("region", { name: "英字を入れる練習" });
  await english.getByRole("textbox").fill("へっぉ");
  await expect(english.getByRole("status")).toContainText("「英数」を1回押して");
  await inspect(page);
  await english.getByRole("textbox").fill("hello");
  await expect(english.getByRole("status")).toHaveText(done);

  const erase = page.getByRole("region", { name: "消す練習" });
  await erase.getByRole("textbox").click();
  await erase.getByRole("textbox").press("Backspace");
  await expect(erase.getByRole("status")).toContainText("余分な文字");
  await erase.getByRole("textbox").press("Backspace");
  await expect(erase.getByRole("status")).toHaveText(done);
  await erase.getByRole("textbox").pressSequentially("mau");
  await expect(erase.getByRole("status")).toContainText("次の練習の欄を押して");
});

test("letters still being converted are not judged until they are settled", async ({ page }) => {
  await page.goto("/docs/start/type");
  const japanese = page.getByRole("region", { name: "日本語を入れる練習" });
  await japanese.getByRole("textbox").click();
  const keyboard = await page.context().newCDPSession(page);
  const text = "マウスが動かない";
  await keyboard.send("Input.imeSetComposition", {
    text,
    selectionStart: text.length,
    selectionEnd: text.length,
  });
  await expect(japanese.getByRole("status")).toContainText("「return」を押すと決まります");
  await keyboard.send("Input.insertText", { text });
  await expect(japanese.getByRole("status")).toHaveText(done);
});

test("the number waits in another tab, and this page stays open", async ({ page }) => {
  await page.goto("/docs/start/tabs");
  const opened = page.waitForEvent("popup");
  await page.getByRole("link", { name: "番号のページを開く" }).click();
  const other = await opened;
  await expect(other.getByRole("article")).toContainText("2804");
  await inspect(other);
  await other.close();
  const practice = page.getByRole("region", { name: "見てきた番号を入れる" });
  await practice.getByRole("textbox").fill("2805");
  await expect(practice.getByRole("status")).toContainText("番号のページをもう一度");
  await practice.getByRole("textbox").fill("２８０４");
  await expect(practice.getByRole("status")).toHaveText(done);
});

test("copying and pasting counts only when it is really pasted, and undo brings text back", async ({
  page,
}) => {
  await page.goto("/docs/start/copy");
  const paste = page.getByRole("region", { name: "貼る練習" });
  const field = paste.getByRole("textbox");
  await field.fill("レジの画面が動かない");
  await expect(paste.getByRole("status")).toContainText("コピーして貼ってください");
  await field.fill("");
  await field.pressSequentially("v");
  await expect(paste.getByRole("status")).toContainText("⌘を押したまま");
  await field.fill("レジの");
  await field.press("ControlOrMeta+a");
  await page.keyboard.press("ControlOrMeta+c");
  await field.fill("");
  await page.keyboard.press("ControlOrMeta+v");
  await expect(paste.getByRole("status")).toContainText("文字を選び直して");
  await field.pressSequentially("画面が動かない");
  await expect(paste.getByRole("status")).toContainText("コピーして貼ってください");
  await field.fill("");
  await paste.getByText("レジの画面が動かない").click({ clickCount: 3 });
  await page.keyboard.press("ControlOrMeta+c");
  await field.click();
  await page.keyboard.press("ControlOrMeta+v");
  await expect(paste.getByRole("status")).toHaveText(done);

  const undo = page.getByRole("region", { name: "戻す練習" });
  await undo.getByRole("textbox").click();
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  await expect(undo.getByRole("status")).toBeEmpty();
  await page.keyboard.press("ControlOrMeta+z");
  await expect(undo.getByRole("textbox")).toHaveValue("会議は3時から");
  await expect(undo.getByRole("status")).toHaveText(done);
});

test("a keyboard without the Japanese keys gets its own drawing, words, and advice", async ({
  page,
}) => {
  await page.goto("/docs/start/type");
  const english = page.getByRole("region", { name: "英字を入れる練習" });
  await expect(page.getByRole("img", { name: /英数、かな/ })).toBeVisible();
  await page.getByRole("radio", { name: "ない" }).check();
  await expect(page.getByRole("img", { name: /control、スペース/ })).toBeVisible();
  await expect(page.getByText("押したまま「スペース」を1回押して、日本語に")).toBeVisible();
  await english.getByRole("textbox").fill("へっぉ");
  await expect(english.getByRole("status")).toContainText("「control」を押したまま");
  await inspect(page);

  // 選んだほうは、ほかのページでも、読み直しても残る
  await page.goto("/docs/start/inside");
  await press(page, "次へ");
  await expect(page.getByText("日本語に切り替えて")).toBeVisible();
  await page.goto("/docs/start");
  await expect(page.getByRole("radio", { name: "ない" })).toBeChecked();
  await page.getByRole("radio", { name: "ある" }).check();
  await expect(page.getByRole("img", { name: /英数/ })).toBeVisible();
});
