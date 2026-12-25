import { expect, type Page } from "@playwright/test";

import { test } from "./accessibility";
import { button, press } from "./actions";

async function first(page: Page) {
  const response = await page.goto("/learn/tomorrow");
  await press(page, "AIに直してもらう");
  return response;
}
async function move(page: Page, title: string) {
  await press(page, "もくじ");
  await page.getByRole("dialog").getByRole("link").filter({ hasText: title }).press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("[data-slot=kicker]")).toContainText(title);
}
const key = "nyanbit:learn:v1:tomorrow";
test("resume on this browser, focus the heading, preserve unrelated records and clear only the selected chapter", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("started")) {
      localStorage.setItem("another:record", "earlier");
      sessionStorage.setItem("started", "1");
    }
  });
  await first(page);
  await expect(page.locator("h1")).toBeFocused();
  await press(page, "使い方");
  await page.keyboard.press("Escape");
  await expect(button(page, "使い方")).toBeFocused();
  await move(page, "PCでファイルを扱う");
  await press(page, "残り", "傘の色を書き足す");
  await page.goto("/");
  await page.getByRole("link", { name: "第2章の続きから" }).press("Enter");
  await expect(page.getByText("どこで練習しますか？")).toBeVisible();
  await move(page, "AIの案を試す");
  await expect(page.getByText("送る文を選んでください")).toBeVisible();
  await press(page, "もくじ");
  await button(page, "今の章を最初から").press("Enter");
  await button(page, "第1章をやり直す").press("Enter");
  await expect(button(page, "AIに直してもらう")).toBeVisible();
  await move(page, "PCでファイルを扱う");
  await expect(page.getByText("どこで練習しますか？")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("another:record"))).toBe("earlier");
});
test("blocked storage: keep chapter positions in this tab until reload", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("storage unavailable");
      },
    }),
  );
  await first(page);
  await expect(page.getByText(/端末には保存できません/)).toBeVisible();
  await move(page, "PCでファイルを扱う");
  await move(page, "AIの案を試す");
  await expect(page.getByText("送る文を選んでください")).toBeVisible();
  await page.reload();
  await expect(button(page, "AIに直してもらう")).toBeVisible();
});
test("keep unreadable data intact unless explicitly replaced", async ({ page }) => {
  await page.goto("/learn/tomorrow");
  await expect(button(page, "AIに直してもらう")).toBeVisible();
  await page.evaluate((name) => localStorage.setItem(name, "unreadable"), key);
  await page.reload();
  await expect(page.getByText(/前の記録を読み取れません/)).toBeVisible();
  await press(page, "AIに直してもらう");
  expect(await page.evaluate((name) => localStorage.getItem(name), key)).toBe("unreadable");
  await press(page, "保存する内容を選ぶ");
  await button(page, "今の続きで上書き").press("Enter");
  await page.reload();
  await expect(page.getByText("送る文を選んでください")).toBeVisible();
});
test("keep the edited chapter from a second tab untouched", async ({ page, context }) => {
  await first(page);
  const second = await context.newPage();
  await second.goto("/learn/tomorrow");
  await press(second, "明日は、毎日使う物だけ出して");
  await expect(page.getByText(/別のタブで記録/)).toBeVisible();
  await press(page, "ひとつ戻る");
  await second.reload();
  await expect(second.getByText("AIの返事（見本）")).toBeVisible();
  await press(page, "保存する内容を選ぶ");
  await button(page, "今の続きは捨てて保存済みの場所へ").press("Enter");
  await expect(page.getByText("AIの返事（見本）")).toBeVisible();
});

test("restart resets even the first screen and respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/learn/files");
  await press(page, "残り");
  await expect(button(page, "残り")).toHaveAttribute("aria-pressed", "true");
  await button(page, "もくじ").press("Enter");
  await button(page, "今の章を最初から").press("Enter");
  await button(page, "第2章をやり直す").press("Enter");
  await expect(button(page, "残り")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("h1")).toBeFocused();
  expect(
    await page
      .locator("[data-slot=sheet]")
      .evaluate((sheet) => getComputedStyle(sheet).animationName),
  ).toBe("none");
});

test("the preview can load and restore saved choices under its script policy", async ({ page }) => {
  await page.addInitScript(() =>
    document.addEventListener("securitypolicyviolation", (event) => {
      document.documentElement.setAttribute("data-blocked", event.violatedDirective);
    }),
  );
  const response = await first(page);
  const policy = response?.headers()["content-security-policy"];
  expect(policy).toMatch(/script-src 'self' 'nonce-[^']+'/);
  expect(policy).not.toMatch(/script-src[^;]+'unsafe-(eval|inline)'/);
  const nonce = await page
    .locator("script[nonce]")
    .first()
    .evaluate((script) => script.nonce);
  expect(policy).toContain("'nonce-" + nonce + "'");
  expect(await page.locator("html").getAttribute("data-blocked")).toBeNull();
  const reloaded = await page.reload();
  await expect(page.getByText("送る文を選んでください")).toBeVisible();
  expect(reloaded?.headers()["content-security-policy"]).not.toContain(nonce);
  expect(await page.locator("html").getAttribute("data-blocked")).toBeNull();
});

const records = {
  tomorrow:
    '{"path":["memo","ask","reply","copy","predict","result","ask2","reply2","predict2","result2","ask3","reply3","predict3","result3","everyday3","decide","changes","lab","end"],"data":{"sent":["book","handkerchief","regardless"],"guesses":["出る","出ない","分からない"],"used":true},"at":"changes"}',
  files:
    '{"path":["start","device","receive","unpack","find","copy","paste","open","type","undo","save","check","paths"],"data":{"os":"Windows","stored":"傘","guess":"まだ分からない"},"at":"paths"}',
  request:
    '{"path":["start","interview","dialogue","where","edit","compose","read","check","problem","trial","inspect","choose","rules","remove","report","photo","hide","removeOne","end"],"data":{"withPerson":false,"route":"screen","useMine":true,"answer":"sample"},"at":"end"}',
  runOnWindows:
    '{"path":["start","tools","receive","open","script","run","browse","address","edit","saved","reload","stop","stale","again","end"],"data":{"os":"Windows","heading":"明日のかばん"},"at":"reload"}',
  runOnMac:
    '{"path":["start","tools","receive","open","script","run","browse","address","edit","saved","reload"],"data":{"os":"Mac","heading":"明日のかばん"},"at":"reload"}',
  runOnScreen:
    '{"path":["start","script","run","browse","address","edit","saved","reload"],"data":{"os":"screen","heading":"わたしの持ち物"},"at":"reload"}',
};
for (const [record, id, scene] of [
  ["tomorrow", "tomorrow", "changes"],
  ["files", "files", "paths"],
  ["request", "request", "end"],
  ["runOnWindows", "run", "reload"],
  ["runOnMac", "run", "reload"],
  ["runOnScreen", "run", "reload"],
] as const) {
  test(`a ${record} record saved in the earlier form still opens, unlike one with an unknown key`, async ({
    page,
  }) => {
    const item = "nyanbit:learn:v1:" + id;
    const save = (raw: string) =>
      page.evaluate(([name, value]) => localStorage.setItem(name, value), [item, raw] as const);
    await page.goto("/learn/missing");
    await save(records[record]);
    await page.goto("/learn/" + id);
    await expect(page).toHaveURL(new RegExp(`/learn/${id}/${scene}$`));
    await expect(page.locator("[data-slot=record-status]")).toHaveCount(0);
    expect(await page.evaluate((name) => localStorage.getItem(name), item)).toBe(records[record]);
    await page.goto("/learn/missing");
    await save(records[record].replace('"data":{', '"data":{"constructor":1,'));
    await page.goto("/learn/" + id);
    await expect(page.getByText(/前の記録を読み取れません/)).toBeVisible();
  });
}

for (const [record, action, result] of [
  ["runOnWindows", "見出しが変わった", "Ctrl ＋ C"],
  ["runOnMac", "見出しが変わった", "control ＋ C"],
  ["runOnScreen", "再読み込みする", "「わたしの持ち物」に変わりました"],
] as const) {
  test(`a ${record} record saved in the earlier form continues with the learner's own choices`, async ({
    page,
  }) => {
    await page.goto("/learn/missing");
    await page.evaluate(
      (raw) => localStorage.setItem("nyanbit:learn:v1:run", raw),
      records[record],
    );
    await page.goto("/learn/run");
    await press(page, action);
    await expect(page.getByRole("main")).toContainText(result);
  });
}

test("a record and a link from the first edition of chapter 1 open the rebuilt chapter from its start", async ({
  page,
}) => {
  await page.goto("/learn/missing");
  await page.evaluate(([name, value]) => localStorage.setItem(name, value), [
    key,
    '{"path":["pick","goal","tabs","scope","ask","copy","select","predict","one","predictOther","two","compare","why","retry","replay","reason","decide","original","end"],"data":{"initial":{"plan":"exceptBook","source":"sample","first":"今日だけ","guesses":{"今日だけ":"出る","毎日":"まだ分からない"}},"next":{"plan":"daily","source":"sample","first":"毎日","guesses":{"今日だけ":"再試行","毎日":"再試行"}},"earlierAI":false,"choice":"undo","previous":{"plan":"exceptBook","source":"sample","first":"今日だけ","guesses":{"今日だけ":"出る","毎日":"まだ分からない"}}},"at":"original"}',
  ] as const);
  const response = await page.goto("/learn/tomorrow/compare");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveURL(/\/learn\/tomorrow\/memo$/);
  await expect(page.locator("[data-slot=record-status]")).toHaveCount(0);
  await press(page, "AIに直してもらう");
  await page.goto("/learn/tomorrow/compare");
  await expect(page).toHaveURL(/\/learn\/tomorrow\/ask$/);
  await expect(page.locator("[data-slot=record-status]")).toHaveCount(0);
  await page.evaluate(
    (name) => localStorage.setItem(name, '{"path":["memo","compare"],"data":{}}'),
    key,
  );
  await page.reload();
  await expect(page.getByText(/前の記録を読み取れません/)).toBeVisible();
});
