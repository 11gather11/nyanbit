import { expect, type Page } from "@playwright/test";

import { inspect, test } from "./accessibility";
import { press } from "./actions";

const result = (page: Page) => page.frameLocator("iframe[title='結果']");

async function rewrite(page: Page, file: string, text: string) {
  await page.getByRole("textbox", { name: file }).fill(text);
}

test("chapter 1: rewriting the condition by hand hides the handkerchief", async ({ page }) => {
  await page.goto("/docs/chapter-1/write");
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
  await rewrite(page, "script.js", "console.log(itmes);");
  await press(page, "動かす");
  await expect(page.getByRole("log")).toContainText("エラー：");
  await expect(page.getByText("知らない名前があるようです")).toBeVisible();
  await inspect(page);
  await rewrite(page, "script.js", "console.log('動きました');");
  await press(page, "動かす");
  await expect(page.getByRole("log")).toHaveText("動きました");
  await expect(page.getByText("動いたにゃ！")).toBeVisible();
});

test("edits stay when another file of the same example is opened", async ({ page }) => {
  await page.goto("/docs/playground");
  await rewrite(page, "index.html", "<h1>旅行の持ち物</h1><ul id=list></ul><form id=add></form>");
  await page.getByRole("radio", { name: "style.css" }).check();
  await expect(page.getByRole("textbox", { name: "style.css" })).toContainText("#006b57");
  await press(page, "動かす");
  await expect(result(page).getByRole("heading")).toHaveText("旅行の持ち物");
});

test("code written here cannot reach the records of the site or the network", async ({ page }) => {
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
      "await attempt('通信', () => fetch('/api/ask'));",
    ].join("\n"),
  );
  await press(page, "動かす");
  await expect(page.getByRole("log").getByRole("listitem")).toHaveText([
    "記録 止められた",
    "親 止められた",
    "通信 止められた",
  ]);
});

test("the frame keeps its limits when it is opened on its own", async ({ request }) => {
  const policy = (await request.get("/playground-frame")).headers()["content-security-policy"];
  expect(policy).toContain("sandbox allow-scripts allow-forms");
  expect(policy).toContain("default-src 'none'");
});
