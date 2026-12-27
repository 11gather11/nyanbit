import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";

import { expect, type Page } from "@playwright/test";

import { inspect, test } from "./accessibility";
import { press } from "./actions";

const result = (page: Page) => page.frameLocator("iframe[title='結果']");

/** 編集する所には見えている行しかないので、見本のファイルから読む */
const example = (name: string) =>
  readFile(new URL(`../content/playground/${name}/script.js`, import.meta.url), "utf8");

async function rewrite(page: Page, file: string, text: string) {
  await page.getByRole("textbox", { name: file }).fill(text);
}

test("suggestions: rewriting the condition by hand hides the handkerchief", async ({ page }) => {
  await page.goto("/docs/suggestions/write");
  await press(page, "動かす");
  await expect(result(page).getByRole("listitem")).toHaveText(["鍵", "財布", "ハンカチ"]);
  const editor = page.getByRole("textbox", { name: "script.js" });
  const code = (await editor.locator(".cm-line").allTextContents()).join("\n");
  await rewrite(page, "script.js", code.replace("item.name !== '本'", "item.when === '毎日'"));
  await press(page, "動かす");
  await expect(result(page).getByRole("listitem")).toHaveText(["鍵", "財布"]);
  await editor.press("ControlOrMeta+z");
  await expect(editor).toContainText("item.name !== '本'");
  await press(page, "見本に戻す", "動かす");
  await expect(result(page).getByRole("listitem")).toHaveText(["鍵", "財布", "ハンカチ"]);
});

test("a mistake shows its error and does not stop the next run", async ({ page }) => {
  await page.goto("/docs/playground");
  await page.getByRole("radio", { name: "まっさら" }).check();
  await page.getByRole("radio", { name: "script.js" }).check();
  await rewrite(page, "script.js", "console.log(nimotsu);");
  await press(page, "動かす");
  await expect(page.getByRole("log")).toContainText("エラー：");
  await expect(page.getByText("知らない名前があるようです")).toBeVisible();
  await inspect(page);
  await rewrite(page, "script.js", "console.log('動きました');");
  await press(page, "動かす");
  await expect(page.getByRole("log")).toHaveText("動きました");
  await expect(page.getByText("動いたにゃ！")).toBeVisible();
});

test("edits stay when another example or file is opened", async ({ page }) => {
  await page.goto("/docs/playground");
  await rewrite(page, "index.html", "<h1>旅行の持ち物</h1><ul id=list></ul><form id=add></form>");
  await page.getByRole("radio", { name: "数を数える" }).check();
  await expect(page.getByRole("textbox", { name: "index.html" })).toContainText("飲んだ水");
  await page.getByRole("radio", { name: "買い物リスト" }).check();
  await page.getByRole("radio", { name: "style.css" }).check();
  await expect(page.getByRole("textbox", { name: "style.css" })).toContainText("#193e39");
  await press(page, "動かす");
  await expect(result(page).getByRole("heading")).toHaveText("旅行の持ち物");
});

test("code written here cannot reach the records of the site or the network", async ({
  page,
  request,
}) => {
  // 応答が読めないだけでなく、そもそも届いていないことを、受ける側で数える
  let arrived = 0;
  const receiver = createServer((_, response) => {
    arrived += 1;
    response.writeHead(200, { "Access-Control-Allow-Origin": "*" }).end();
  });
  receiver.listen(0, "127.0.0.1");
  await once(receiver, "listening");
  const address = receiver.address();
  if (typeof address !== "object" || !address) throw new Error("受信先を開けませんでした");
  const url = `http://127.0.0.1:${address.port}/`;
  await request.get(url);
  expect(arrived).toBe(1);

  await page.goto("/docs/playground");
  await page.evaluate(() => localStorage.setItem("nyanbit:test", "本人の記録"));
  await page.getByRole("radio", { name: "まっさら" }).check();
  await page.getByRole("radio", { name: "script.js" }).check();
  await rewrite(
    page,
    "script.js",
    [
      "const attempt = async (name, run) => {",
      "  try { await run(); console.log(name + ' できた'); }",
      "  catch { console.log(name + ' 止められた'); }",
      "};",
      "await attempt('記録', () => localStorage.getItem('nyanbit:test'));",
      "await attempt('親', () => parent.document.title);",
      `await attempt('通信', () => fetch('${url}'));`,
      `await attempt('画像', async () => { const i = new Image(); i.src = '${url}'; await i.decode(); });`,
    ].join("\n"),
  );
  await press(page, "動かす");
  await expect(page.getByRole("log").getByRole("listitem")).toHaveText([
    "記録 止められた",
    "親 止められた",
    "通信 止められた",
    "画像 止められた",
  ]);
  expect(arrived).toBe(1);
  receiver.close();
});

test("an unclosed tag does not swallow the code or leave the cat waiting", async ({ page }) => {
  await page.goto("/docs/playground");
  await page.getByRole("radio", { name: "まっさら" }).check();
  await rewrite(
    page,
    "index.html",
    "<script>const show = 1, send = 2;</script><h1>メモ</h1><textarea>閉じ忘れ<!--",
  );
  await page.getByRole("radio", { name: "script.js" }).check();
  await rewrite(
    page,
    "script.js",
    "document.body.replaceChildren('作り直した');\nconsole.log('</script>の後も動いた');",
  );
  await press(page, "動かす");
  await expect(page.getByRole("log")).toHaveText("</script>の後も動いた");
  await expect(page.getByText("動いたにゃ！")).toBeVisible();
  await expect(result(page).locator("head style")).toHaveCount(1);
});

test("the frame keeps its limits when it is opened on its own", async ({ request }) => {
  const policy = (await request.get("/playground-frame")).headers()["content-security-policy"];
  expect(policy).toContain("sandbox allow-scripts allow-forms");
  expect(policy).toContain("default-src 'none'");
});

test("reviewing: the test notices the bug before the fix and passes after it", async ({ page }) => {
  await page.goto("/docs/reviewing/test");
  await press(page, "動かす");
  const results = result(page).getByRole("listitem");
  await expect(results).toHaveText(["OK 1回押すと印が付く", "NG 2回押すと印が外れる"]);
  const code = await example("test");
  await rewrite(
    page,
    "script.js",
    code.replace("item.marked = true", "item.marked = !item.marked"),
  );
  await press(page, "動かす");
  await expect(results).toHaveText(["OK 1回押すと印が付く", "OK 2回押すと印が外れる"]);
});

test("reviewing: the key stays marked however often it is pressed", async ({ page }) => {
  await page.goto("/docs/reviewing");
  await press(page, "動かす");
  const key = result(page).getByRole("button", { name: "鍵" });
  await key.click();
  await key.click();
  await expect(result(page).locator("#remaining")).toHaveText("財布、傘");
  await expect(result(page).locator("#tomorrow")).toHaveText("鍵、財布");
});

test("reading-code: the word false hides an item although it is not packed", async ({ page }) => {
  await page.goto("/docs/reading-code/text-trap");
  await press(page, "動かす");
  await expect(result(page).locator("#remaining li")).toHaveText(["財布", "傘"]);
  const code = await example("pack");
  await rewrite(
    page,
    "script.js",
    code.replace("'財布', daily: true, marked: false", "'財布', daily: true, marked: 'false'"),
  );
  await press(page, "動かす");
  await expect(result(page).locator("#remaining li")).toHaveText(["傘"]);
});

test("building: looking at the ID returns only the pressed book", async ({ page }) => {
  await page.goto("/docs/building/same-title");
  await press(page, "動かす");
  const returned = result(page).locator("#returned li");
  await result(page).getByRole("button", { name: "返した" }).first().click();
  await expect(returned).toHaveCount(2);
  const code = await example("books");
  await rewrite(
    page,
    "script.js",
    code.replace("other.title === book.title", "other.id === book.id"),
  );
  await press(page, "動かす");
  await result(page).getByRole("button", { name: "返した" }).first().click();
  await expect(returned).toHaveCount(1);
});
