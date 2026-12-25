import { expect, type Page } from "@playwright/test";

import { test } from "./accessibility";
import { button, press } from "./actions";

const openFirst = "ユイさんに聞いてみる";
async function askYui(page: Page) {
  await page.goto("/learn/request");
  await press(page, openFirst);
  await expect(page.locator("main")).not.toContainText("玄関");
  await page.getByRole("textbox").fill("どこで使うの？");
  await press(page, "会話の見本を試す", "荷造りのときは、何を見たい？");
  await expect(page.getByRole("log")).not.toContainText("玄関");
  await press(page, "そのあと、どうするの？");
  await expect(page.getByRole("log")).toContainText("玄関");
  await press(page, "直したい動きを言葉にする");
}

async function write(page: Page) {
  await press(
    page,
    "この画面で書く",
    "持ち物メモを直したいです。",
    "コピー",
    "下書きの空行",
    "貼り付け",
    "もう一度貼り付け",
  );
  await expect(page.locator(".typed-line")).toHaveText(
    "持ち物メモを直したいです。持ち物メモを直したいです。",
  );
  await press(page, "最後の貼り付けを取り消す");
  await expect(page.locator(".typed-line")).toHaveText("持ち物メモを直したいです。");
  await press(page, "依頼を書き足す");
  await expect(button(page, "自分の文を例文と比べる")).toBeDisabled();
}
const own = "持ち物メモを直したいです。入れた物は出発前にも見返せるように。";

async function chooseA(page: Page) {
  await press(page, "傘　まだ　印を付ける", "残り");
  await expect(page.locator(".pack-list")).toHaveText("財布まだ傘入れた");
  await press(page, "二つの案で直してみる", "財布だけ", "イの傘に印を付ける");
  await expect(button(page, "直ったか確かめる")).toHaveCount(0);
  await press(page, "アの傘に印を付ける");
  await expect(page.locator(".copy p")).toHaveText([
    "印を付けた後の「残り」　財布",
    "印を付けた後の「残り」　財布",
  ]);
  await press(page, "直ったか確かめる", "「残り」をもう一度見る", "「全部」を開いてみる");
  await expect(page.getByRole("cell").first()).toContainText("傘✓ 入れた");
  await expect(page.getByRole("cell").last()).not.toContainText("傘");
  await press(page, "コピー イ");
  await expect(button(page, "二つの決まりを読む")).toHaveCount(0);
  await press(page, "コピー ア", "二つの決まりを読む");
}

test("hear the request, try the symptom and two repairs before advising a person, then try new examples", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") requests.push(r.url());
  });
  await askYui(page);
  await write(page);
  await page.getByRole("textbox").fill(own);
  await press(page, "自分の文を例文と比べる", "下書きを直す");
  await expect(page.getByRole("textbox")).toHaveValue(own);
  await press(page, "自分の文を例文と比べる", "自分の文で相談する", "返事の見本を試す");
  await chooseA(page);
  await press(page, "取り出したときも試す", "財布だけ", "傘　入れた　印を外す", "残り");
  await expect(page.locator(".pack-list")).toHaveText("財布まだ傘まだ");
  await press(page, "ユイさんに伝える", "伝え方の例を見る", "別の相談で試す");
  await expect(page.locator("main")).not.toContainText("保存した写真");
  await press(page, "友人の話を聞く", "保存した写真から1枚消す", "保存した写真を開く");
  await expect(page.locator(".album")).not.toContainText("駅");
  await press(page, "元に戻して試し直す", "見せるときだけ1枚飛ばす", "保存した写真を開く");
  await expect(page.locator(".album")).toHaveText("海駅山");
  await press(page, "別の人にも聞いてみる", "見せるときだけ1枚飛ばす", "保存した写真を開く");
  await expect(page.locator(".album")).toHaveText("海駅駅山");
  await press(page, "元に戻して試し直す", "保存した写真から1枚消す", "保存した写真を開く");
  await expect(page.locator(".album")).toHaveText("海駅山");
  await press(page, "今回の学びを振り返る");
  await page.getByRole("textbox").first().fill("二つを比べた");
  await page.getByRole("textbox").last().fill("本物のファイルでも試す");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    button(page, "振り返りをファイルにする").click(),
  ]);
  await expect(page.getByRole("link", { name: "第4章へ" })).toBeVisible();
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk);
  const contents = Buffer.concat(chunks).toString();
  expect(contents).toContain("教材の見本で二つの案を試した");
  expect(contents).toContain("二つを比べた");
  expect(contents).toContain("本物のファイルでも試す");
  expect(contents).not.toContain(own);
  expect(requests).toEqual([]);
  const stored = await page.evaluate(() => JSON.stringify(localStorage));
  expect(stored).not.toContain(own);
  expect(stored).not.toContain("どこで使うの");
  expect(stored).not.toContain("二つを比べた");
});

test("keep an unsuitable AI reply distinct from the decision, send just the revised draft", async ({
  page,
}) => {
  const posts: unknown[] = [];
  await page.route("**/api/ask", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { available: true } });
    posts.push(route.request().postDataJSON());
    return route.fulfill({ json: { answer: "delete" } });
  });
  await askYui(page);
  await press(
    page,
    "Macで書く",
    "一文だけ選んだ",
    "空行に線を移した",
    "同じ文が二つ並んだ",
    "一文に戻した",
    "依頼を書いて保存した",
  );
  await page.getByRole("textbox").fill(own);
  await press(page, "自分の文を例文と比べる", "自分の文で相談する");
  await page.reload();
  await expect(page.getByText("下書きは保存していません")).toBeVisible();
  await press(page, "もう一度書く");
  await page.getByRole("textbox").fill(own);
  await press(page, "自分の文を例文と比べる", "自分の文で相談する", "実際のAIに相談する");
  await expect(page.getByRole("textbox")).toHaveValue(own);
  await page.getByRole("textbox").fill("傘の記録は残してください。");
  await press(page, "何を送るか確かめる", "この文をAIに送る");
  await expect(page.getByText("AIの返事あり")).toBeVisible();
  await chooseA(page);
  await expect(page.getByText(/AIが選んだのはイ/)).toBeVisible();
  expect(posts).toEqual([{ kind: "packed", text: "傘の記録は残してください。" }]);
});

test("trying the sample and returning to write keeps a private draft within this chapter", async ({
  page,
}) => {
  await askYui(page);
  await write(page);
  await page.getByRole("textbox").fill(own);
  await press(page, /例文で続ける/);
  await expect(page.getByRole("main")).not.toContainText(own);
  await expect(button(page, "例文で相談する")).toBeVisible();
  await press(page, "自分で書いてみる");
  await expect(page.getByRole("textbox")).toHaveValue(own);
  await page.reload();
  await expect(page.getByRole("textbox")).toHaveValue("");
});

test("a beginner can copy a line across apps and return to the wording sent to AI", async ({
  page,
}) => {
  await page.route("**/api/ask", (r) =>
    r.fulfill({ json: r.request().method() === "GET" ? { available: true } : { answer: "hide" } }),
  );
  await askYui(page);
  await press(
    page,
    "Windowsで書く",
    "一文だけ選んだ",
    "空行に線を移した",
    "同じ文が二つ並んだ",
    "一文に戻した",
    "依頼を書いて保存した",
  );
  await expect(page.getByRole("main")).toContainText("ブラウザ");
  await expect(page.locator("kbd")).toHaveText(["Ctrl", "C", "Ctrl", "V"]);
  await page.getByRole("textbox").fill(own);
  await press(page, "自分の文を例文と比べる", "自分の文で相談する", "実際のAIに相談する");
  const edited = "残りだけから外してください。";
  await page.getByRole("textbox").fill("");
  await page.getByRole("textbox").fill(edited);
  await press(page, "何を送るか確かめる", "この文をAIに送る");
  await expect(page.getByText("AIの返事あり")).toBeVisible();
  await press(page, "ひとつ戻る");
  await expect(page.getByRole("blockquote")).toHaveText(edited);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(edited);
  await press(page, "ひとつ戻る");
  await page.reload();
  await expect(page.getByText("下書きは保存していません")).toBeVisible();
  await press(page, "例文を使う");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});

test("when the AI cannot answer, do not submit twice and allow a sample", async ({ page }) => {
  let attempts = 0;
  await page.route("**/api/ask", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { available: true } });
    attempts++;
    return route.abort();
  });
  await askYui(page);
  await write(page);
  await page.getByRole("textbox").fill(own);
  await press(page, "自分の文を例文と比べる", "自分の文で相談する", "実際のAIに相談する");
  await press(page, "何を送るか確かめる");
  await expect(page.getByText("CloudflareのWorkers AI")).toBeVisible();
  expect(attempts).toBe(0);
  await press(page, "この文をAIに送る");
  await expect(page.getByRole("status")).toContainText("届いているかも");
  await press(page, "見本の案を試す");
  await expect(page.getByText("教材の見本")).toBeVisible();
  expect(attempts).toBe(1);
});
