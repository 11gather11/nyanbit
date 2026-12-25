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
  await page.goto("/learn/tomorrow");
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
  await page.goto("/learn/tomorrow");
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
  await page.goto("/learn/tomorrow");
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
  await press(page, "本の設定　今日だけ", "本は明日出る", "本物のAIに頼んでみる");
  await press(page, "第1章を振り返る");
  await expect(page.getByRole("link", { name: "第2章へ" })).toBeVisible();
});

async function openOwn(page: Page) {
  await page.addInitScript(() =>
    localStorage.setItem(
      "nyanbit:learn:v1:tomorrow",
      JSON.stringify({
        path: ["memo", "ask", "changes", "lab"],
        data: { sent: ["everyday"], guesses: [], used: true },
        at: "lab",
      }),
    ),
  );
  await page.goto("/learn/tomorrow");
  await press(page, "本物のAIに頼んでみる");
}

test("the code the AI wrote is read and run on a copy, and the person asks again", async ({
  page,
}) => {
  const posts: unknown[] = [];
  const replies = ["item.name !== '本' && item.name !== '傘'", "item.when === '毎日'"];
  await page.route("**/api/ask", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { available: true } });
    posts.push(route.request().postDataJSON());
    return route.fulfill({ json: { answer: replies[posts.length - 1] } });
  });
  await openOwn(page);
  await press(page, "自分の文でAIに頼む");
  await page.getByRole("textbox").fill("本と傘は出さないで");
  await press(page, "何を送るか確かめる");
  await expect(page.getByRole("blockquote")).toHaveText("本と傘は出さないで");
  expect(posts).toEqual([]);
  await press(page, "この文をAIに送る", /item\.name !== '傘'/);
  await expect(page.locator("main")).toContainText(
    "名前が「本」ではない、かつ、名前が「傘」ではない物を出す",
  );
  await press(page, "コピーで動かす");
  await expect(leftOut(page)).toHaveText(["本", "傘"]);
  await press(page, "頼み方を変えて試す", "自分の文でAIに頼む");
  await expect(page.getByRole("textbox")).toHaveValue("本と傘は出さないで");
  await page.getByRole("textbox").fill("毎日の物だけ");
  await press(page, "何を送るか確かめる", "この文をAIに送る", "item.when === '毎日'");
  await press(page, "コピーで動かす");
  await expect(leftOut(page)).toHaveText(["本", "ハンカチ", "傘"]);
  await press(page, "希望どおりになった");
  await expect(page.getByRole("link", { name: "第2章へ" })).toBeVisible();
  expect(posts).toEqual([
    { kind: "tomorrow", text: "本と傘は出さないで" },
    { kind: "tomorrow", text: "毎日の物だけ" },
  ]);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain("毎日の物だけ");
});

test("a late animation frame does not take the focus from the next button", async ({ page }) => {
  await openOwn(page);
  await press(page, "返事の見本を試す");
  await page.evaluate(() => {
    const held: FrameRequestCallback[] = [];
    window.requestAnimationFrame = (run) => held.push(run);
    window.addEventListener("late-frame", () => {
      for (const run of held) run(0);
    });
  });
  await button(page, "item.when === '毎日'").press("Enter");
  await button(page, "コピーで動かす").focus();
  await page.evaluate(() => window.dispatchEvent(new Event("late-frame")));
  await expect(button(page, "コピーで動かす")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button(page, "希望どおりになった")).toBeVisible();
});

test("a reply that is not a condition is never run, and the sample finishes the lesson", async ({
  page,
}) => {
  await page.route("**/api/ask", (route) =>
    route.fulfill({
      json:
        route.request().method() === "GET"
          ? { available: true }
          : { answer: "document.body.remove()" },
    }),
  );
  await openOwn(page);
  await press(page, "自分の文でAIに頼む", "何を送るか確かめる", "この文をAIに送る");
  await expect(page.getByRole("status")).toContainText("試せる返事を受け取れませんでした");
  await press(page, "見本の案を試す");
  await expect(page.getByText("AIの返事（見本）")).toBeVisible();
  await press(page, "item.when === '毎日'", "コピーで動かす", "希望どおりになった");
  await expect(page.getByRole("link", { name: "第2章へ" })).toBeVisible();
});

test("same-place double taps advance only once and the first action fits a small phone", async ({
  browser,
}) => {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true });
  await page.goto("/learn/tomorrow");
  await expect(button(page, "AIに直してもらう")).toBeInViewport({ ratio: 1 });
  await button(page, "AIに直してもらう").dblclick();
  await expect(page).toHaveURL(/\/learn\/tomorrow\/ask$/);
  await button(page, naming).tap();
  await expect(page).toHaveURL(/\/learn\/tomorrow\/reply$/);
  await page.close();
});
