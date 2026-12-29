import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";

import { expect, type Page } from "@playwright/test";

import { forEachInOrder } from "../../../scripts/in-order.ts";
import { inspect, test } from "./accessibility";
import { press } from "./actions";

const result = (page: Page) => page.frameLocator("iframe[title='結果']");

async function rewrite(page: Page, file: string, text: string) {
  await page.getByRole("textbox", { name: file }).fill(text);
}

test("a rewritten example runs, and can be undone or put back", async ({ page }) => {
  await page.goto("/docs/playground");
  await page.getByRole("radio", { name: "script.js" }).check();
  const editor = page.getByRole("textbox", { name: "script.js" });
  const count = result(page).locator("#count");
  const plus = result(page).getByRole("button", { name: "1杯飲んだ" });
  await press(page, "動かす");
  await plus.click();
  await expect(count).toHaveText("1");
  const code = (await editor.locator(".cm-line").allTextContents()).join("\n");
  await rewrite(page, "script.js", code.replace("count + 1", "count + 2"));
  await press(page, "動かす");
  await plus.click();
  await expect(count).toHaveText("2");
  await editor.press("ControlOrMeta+z");
  await expect(editor).toContainText("count + 1");
  await rewrite(page, "script.js", code.replace("count + 1", "count + 3"));
  await press(page, "見本に戻す", "動かす");
  await plus.click();
  await expect(count).toHaveText("1");
});

test("a mistake shows its error and does not stop the next run", async ({ page }) => {
  await page.goto("/docs/playground");
  await page.getByRole("radio", { name: "まっさら" }).check();
  await page.getByRole("radio", { name: "script.js" }).check();
  await rewrite(page, "script.js", "console.log(nimotsu);");
  await press(page, "動かす");
  await expect(page.getByRole("log")).toContainText("エラー：");
  await expect(page.getByText("見つからない名前があるようです")).toBeVisible();
  await inspect(page);
  await rewrite(page, "script.js", "console.log('動きました');");
  await press(page, "動かす");
  await expect(page.getByRole("log")).toHaveText("動きました");
  await expect(page.getByText("動きました。")).toBeVisible();
});

test("edits stay when another example or file is opened", async ({ page }) => {
  await page.goto("/docs/playground");
  await rewrite(
    page,
    "index.html",
    "<h1>歩いた数</h1><b id=count></b><button id=plus>1歩</button>",
  );
  await page.getByRole("radio", { name: "script.js" }).check();
  await page.getByRole("radio", { name: "まっさら" }).check();
  await expect(page.getByRole("textbox", { name: "index.html" })).not.toContainText("歩いた数");
  await page.getByRole("radio", { name: "数を数える" }).check();
  await page.getByRole("radio", { name: "style.css" }).check();
  await expect(page.getByRole("textbox", { name: "style.css" })).toContainText("#193e39");
  await press(page, "動かす");
  await expect(result(page).getByRole("heading")).toHaveText("歩いた数");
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
  await page.evaluate(() => localStorage.setItem("tsukurimichi:test", "本人の記録"));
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
      "await attempt('記録', () => localStorage.getItem('tsukurimichi:test'));",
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

test("an unclosed tag does not swallow the code or keep the result waiting", async ({ page }) => {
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
  await expect(page.getByText("動きました。")).toBeVisible();
  await expect(result(page).locator("head style")).toHaveCount(1);
});

test("the frame keeps its limits when it is opened on its own", async ({ request }) => {
  const policy = (await request.get("/playground-frame")).headers()["content-security-policy"];
  expect(policy).toContain("sandbox allow-scripts allow-forms");
  expect(policy).toContain("default-src 'none'");
});

/** 本文に載せたコードを、題名か、中の文字で取り出す */
async function codeIn(name: string, mark: string) {
  const text = await readFile(new URL(`../content/docs/${name}.mdx`, import.meta.url), "utf8");
  const blocks = [...text.matchAll(/^```\w+[^\n]*\n.*?^```$/gms)].map(([block]) => block);
  const found = blocks.find((block) => block.includes(mark)) ?? "";
  return found.split("\n").slice(1, -1).join("\n");
}

test("start: a page of one's own can be made without an AI", async ({ page }) => {
  await page.goto("/docs/start/own-page");
  await rewrite(page, "index.html", await codeIn("start/own-page", 'title="index.html"'));
  await page.getByRole("radio", { name: "style.css" }).check();
  await rewrite(page, "style.css", await codeIn("start/own-page", 'title="style.css"'));
  await page.getByRole("radio", { name: "script.js" }).check();
  await rewrite(page, "script.js", await codeIn("start/own-page", 'title="script.js"'));
  await press(page, "動かす");
  const sign = result(page).getByRole("listitem").filter({ hasText: "看板を出す" });
  await sign.click();
  await expect(sign).toHaveCSS("text-decoration-line", "line-through");
  await sign.click();
  await expect(sign).toHaveCSS("text-decoration-line", "none");
});

test("start: the heading can be rewritten by hand, broken, and put back", async ({ page }) => {
  await page.goto("/docs/start/inside");
  const heading = result(page).getByRole("heading");
  await press(page, "動かす", "次へ");
  const editor = page.getByRole("textbox", { name: "index.html" });
  await editor.press("ControlOrMeta+Home");
  await forEachInOrder(Array.from("<h1>困りごと受付"), () => page.keyboard.press("ArrowRight"));
  await forEachInOrder(Array.from("困りごと受付"), () => page.keyboard.press("Backspace"));
  await page.keyboard.insertText("店の困りごと");
  await press(page, "動かす");
  await expect(heading).toHaveText("店の困りごと");
  await press(page, "次へ");
  await editor.press("ControlOrMeta+Home");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Backspace");
  await press(page, "動かす");
  await expect(result(page).locator("body")).toContainText("h1>店の困りごと");
  await expect(heading).toHaveCount(0);
  await press(page, "見本に戻す", "動かす");
  await expect(heading).toHaveText("困りごと受付");
});

test("start: one press copies the request with the code as it is now, and the answer replaces it", async ({
  page,
  context,
}) => {
  // 画面を出さない Chrome は、押した直後のコピーも許可がないと止める
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 1235, height: 800 });
  await page.goto("/docs/start/ask-ai");
  const work = page.getByRole("region", { name: "コードを書いて動かす" });
  const editor = page.getByRole("textbox", { name: "script.js" });
  const rows = result(page).getByRole("listitem");
  await press(page, "動かす");
  await expect(rows).toHaveText([/^予約/, /^名刺/, /^レジ/]);
  await editor.press("ControlOrMeta+End");
  await page.keyboard.insertText("// 自分で足した行");
  await press(page, "次へ");
  await expect(page.locator(":focus")).toHaveText("手順 2 / 4ChatGPTに頼む");
  await press(page, "頼む文とコードをまとめてコピー");
  await expect(work.getByText("✓ コピーしました")).toBeVisible();
  await editor.press("ControlOrMeta+a");
  await page.keyboard.press("ControlOrMeta+v");
  await expect(editor).toContainText("急ぎの依頼は、題名の前に");
  await expect(editor).toContainText("自分で足した行");
  // コードが変わったら、前にコピーした文はもう今の物ではない
  await expect(work.getByText("✓ コピーしました")).toHaveCount(0);

  await press(page, "次へ", "うまくいかないとき、ChatGPTを使えないとき");
  await work.locator("figure").getByRole("button").click();
  await editor.press("ControlOrMeta+a");
  await page.keyboard.press("ControlOrMeta+v");
  await press(page, "動かす");
  await expect(rows).toHaveText([/^急ぎ 予約/, /^名刺/, /^急ぎ レジ/]);
  await press(page, "次へ");
  await expect(work.getByRole("button", { name: "次へ" })).toBeDisabled();
  // スマホでは結果の下に「次へ」があるので、押したら手順の頭まで戻す
  await page.setViewportSize({ width: 390, height: 844 });
  await press(page, "前へ");
  await expect(work.getByText("コードを入れ替えて動かす", { exact: true })).toBeInViewport({
    ratio: 1,
  });
});

test("start: a request that could not be copied can still be read and copied by hand", async ({
  page,
}) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("止められた"));
  });
  await page.goto("/docs/start/ask-ai");
  await press(page, "次へ", "頼む文とコードをまとめてコピー");
  await expect(page.getByText("コピーできませんでした")).toBeVisible();
  await page.getByText("コピーする文を全部見る", { exact: true }).click();
  await expect(page.getByText("【index.html】")).toBeVisible();
});

test("start: on a laptop, the code stays in view while a long step is read to its end", async ({
  page,
}) => {
  // MacBook の Chrome。縦に並べたタブを出したときと、閉じたとき
  await forEachInOrder([1235, 1470], async (width) => {
    await page.setViewportSize({ width, height: 800 });
    // 手順の中の長い1行に押されて、コードの幅が変わらない
    await page.goto("/docs/start/ask-ai");
    const asked = page.getByRole("textbox", { name: "script.js" });
    const beside = (await asked.boundingBox())?.width;
    await press(page, "次へ", "次へ", "うまくいかないとき、ChatGPTを使えないとき");
    expect((await asked.boundingBox())?.width).toBe(beside);
    await page.goto("/docs/start/own-page");
    const editor = page.getByRole("textbox", { name: "index.html" });
    await press(page, "次へ", "AIを使えない人は、この見本から始められます");
    const last = page.getByText("動いたら、1の自分の一覧に作り変えます。");
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 1 });
    await expect(editor).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: "動かす" })).toBeInViewport({ ratio: 1 });
  });
});
