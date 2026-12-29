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

/** 見本のコードをコピーする。書き終わる前に貼ると、前にコピーした文が入る */
async function copySample(page: Page, part: string) {
  await page.locator("figure").getByRole("button").click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain(part);
}

test("start: three answers become a request, and the page made from it is saved as a file", async ({
  page,
  context,
}, info) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/start/own-page");
  const editor = page.getByRole("textbox", { name: "index.html" });
  const paste = async () => {
    await editor.press("ControlOrMeta+a");
    await page.keyboard.press("ControlOrMeta+v");
  };
  await expect(page.getByRole("button", { name: "頼む文をコピー" })).toBeDisabled();
  await page.getByLabel("誰が使いますか").fill("旅行に行く人");
  await page.getByLabel("何に困っていますか").fill("何を入れたか忘れる");
  await page.getByLabel("何ができたら合格ですか").fill("押すと線が引かれる");
  await press(page, "頼む文をコピー");
  await expect(page.getByText("✓ コピーしました")).toBeVisible();
  await paste();
  await expect(editor).toContainText("困っていること：何を入れたか忘れる");
  await expect(editor).toContainText("1つのHTMLファイルにまとめて");

  await press(page, "次へ", "うまくいかないとき、ChatGPTを使えないとき");
  await copySample(page, "充電器");
  await paste();
  await press(page, "動かす");
  await result(page).getByText("充電器").click();
  await expect(result(page).getByText("充電器")).toHaveCSS("text-decoration-line", "line-through");

  const save = async (name: string) => {
    const saved = page.waitForEvent("download");
    await press(page, "MacBookに保存する");
    const file = await saved;
    expect(file.suggestedFilename()).toBe("my-page.html");
    const path = info.outputPath(name);
    await file.saveAs(path);
    return path;
  };
  const opened = await context.newPage();
  await opened.goto(`file://${await save("full.html")}`);
  await expect(opened.getByRole("heading")).toHaveText("旅行に持っていくもの");
  // 文字の種類を書いていないコードでも、開いたときに日本語が読める
  await rewrite(page, "index.html", "<h1>買い物メモ</h1>");
  await opened.goto(`file://${await save("bare.html")}`);
  await expect(opened.getByRole("heading")).toHaveText("買い物メモ");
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
  await copySample(page, "急ぎ ");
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
    await press(page, "次へ", "うまくいかないとき、ChatGPTを使えないとき");
    const last = page.getByText("結果に自分の持ち物が出たら、成功です。");
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 1 });
    await expect(editor).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: "動かす" })).toBeInViewport({ ratio: 1 });
  });
});

/** 本文に載せたコードを、中の文字で取り出す */
async function codeIn(name: string, mark: string) {
  const text = await readFile(new URL(`../content/docs/${name}.mdx`, import.meta.url), "utf8");
  const blocks = [...text.matchAll(/^```\w+[^\n]*\n.*?^```$/gms)].map(([block]) => block);
  const found = blocks.find((block) => block.includes(mark)) ?? "";
  return found.split("\n").slice(1, -1).join("\n");
}

/** コードを書いて動かし、届いた文字を確かめる */
async function writes(page: Page, code: string, lines: string[]) {
  await rewrite(page, "script.js", code);
  await press(page, "動かす");
  await expect(page.getByRole("log").getByRole("listitem")).toHaveText(lines);
}

test("screen: the first JavaScript shows what it wrote, and names what it does not know", async ({
  page,
}) => {
  await page.goto("/docs/screen/js-words");
  await press(page, "動かす");
  await expect(page.getByRole("log")).toHaveText("こんにちは");
  await expect(page.locator("iframe")).toBeHidden();
  await writes(page, 'console.log(3 + 2);\nconsole.log("3 + 2");', ["5", "3 + 2"]);
  await writes(page, 'const count = 3;\nconsole.log("残っている依頼は", count);', [
    "残っている依頼は 3",
  ]);
  await rewrite(page, "script.js", "const count = 3;\nconsole.log(cout);");
  await press(page, "動かす");
  await expect(page.getByText("見つからない名前があるようです")).toBeVisible();
  await expect(page.getByRole("log")).toContainText("cout is not defined");
});

test("screen: one ticket, then many, then only the ones not finished", async ({ page }) => {
  await page.goto("/docs/screen/js-data");
  await press(page, "動かす");
  await expect(page.getByRole("log")).toHaveText("レジの画面が動かない");
  await writes(page, await codeIn("screen/js-data", "tickets.length"), ["2"]);

  await page.goto("/docs/screen/js-repeat");
  await press(page, "動かす");
  await expect(page.getByRole("log").getByRole("listitem")).toHaveCount(3);
  const finished = await codeIn("screen/js-repeat", 'status: "done"');
  await writes(page, finished, ["予約の電話がつながらない"]);
  await writes(page, finished.replace("===", "!=="), ["レジの画面が動かない"]);
});

test("screen: a step with a name does nothing until it is called", async ({ page }) => {
  await page.goto("/docs/screen/js-page");
  const rows = result(page).getByRole("listitem");
  await press(page, "動かす");
  await expect(rows).toHaveText(["レジの画面が動かない"]);
  const named = await codeIn("screen/js-page", "function add(title) {\n");
  await rewrite(page, "script.js", named);
  await press(page, "動かす");
  await expect(rows).toHaveText(["レジの画面が動かない", "名刺を追加で頼みたい"]);
  await rewrite(page, "script.js", named.replaceAll(/^add\(.*$/gm, ""));
  await press(page, "動かす");
  await expect(page.getByText("動きました。")).toBeVisible();
  await expect(rows).toHaveCount(0);
});

test("screen: a press adds what was written, and empties the field", async ({ page }) => {
  await page.goto("/docs/screen/js-event");
  const send = result(page).getByRole("button", { name: "出す" });
  const rows = result(page).getByRole("listitem");
  await press(page, "動かす");
  await send.click();
  await send.click();
  await expect(rows).toHaveText(["押されました", "押されました"]);
  const code = await readFile(
    new URL("../content/playground/event/script.js", import.meta.url),
    "utf8",
  );
  const received = await codeIn("screen/js-event", "title.value;");
  const emptied = await codeIn("screen/js-event", 'title.value = "";');
  await rewrite(
    page,
    "script.js",
    code
      .replace('  line.textContent = "押されました";', received)
      .replace("  list.append(line);", `  list.append(line);\n${emptied}`),
  );
  await press(page, "動かす");
  const field = result(page).getByRole("textbox", { name: "困っていること" });
  await field.fill("マウスが動かない");
  await send.click();
  await expect(rows).toHaveText(["マウスが動かない"]);
  await expect(field).toHaveValue("");
});

test("screen: which rule comes first decides the order", async ({ page }) => {
  await page.goto("/docs/screen/js-order");
  await press(page, "動かす");
  await expect(page.getByRole("log")).toHaveText("[1,2,3]");
  await writes(page, await codeIn("screen/js-order", "if (a.urgent) return -1;"), [
    "レジの画面が動かない",
    "名刺を追加で頼みたい",
  ]);
  const both = await codeIn("screen/js-order", "a.done ? 1 : -1");
  await writes(page, both, [
    "レジの画面が動かない",
    "名刺を追加で頼みたい",
    "予約の電話がつながらない",
  ]);
  const swapped = both.replace(/( {2}if \(a\.done.*\n)( {2}if \(a\.urgent.*\n)/, "$2$1");
  expect(swapped).not.toBe(both);
  await writes(page, swapped, [
    "レジの画面が動かない",
    "予約の電話がつながらない",
    "名刺を追加で頼みたい",
  ]);
});

test("screen: a changed copy leaves the first one as it was", async ({ page }) => {
  await page.goto("/docs/screen/js-make");
  await press(page, "動かす");
  await expect(page.getByRole("log")).toHaveText(
    '["プリンターから紙が出ない","予約の電話がつながらない"]',
  );
  await writes(page, await codeIn("screen/js-make", "const changed"), [
    '{"id":1,"title":"レジの画面が動かない","status":"done"}',
    '{"id":1,"title":"レジの画面が動かない","status":"open"}',
  ]);
  await rewrite(page, "script.js", await codeIn("screen/js-make", "const after"));
  await press(page, "動かす");
  await expect(page.getByRole("log")).toContainText('"レジの画面が動かない","status":"done"');
  await expect(page.getByRole("log")).toContainText('"プリンターから紙が出ない","status":"open"');
});

test("server: waiting, answering, and failing are tried before a server is asked", async ({
  page,
}) => {
  await page.goto("/docs/server/js-wait");
  await press(page, "動かす");
  const log = page.getByRole("log").getByRole("listitem");
  await expect(log).toHaveText(["注文した", "届いた"]);
  await writes(page, await codeIn("server/js-wait", "const answer"), ["名刺が届いた"]);
  const failing = await codeIn("server/js-wait", "throw new Error(");
  await writes(page, failing, ["困った：品物の名前がありません"]);
  await writes(page, failing.replace('order("")', 'order("名刺")'), ["名刺が届いた", "受け取った"]);
});
