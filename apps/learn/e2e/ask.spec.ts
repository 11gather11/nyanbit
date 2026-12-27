import { expect, type Page } from "@playwright/test";

import { inspect, test } from "./accessibility";
import { press } from "./actions";

type Reply = { status: number; answer?: string };

/** 本物のAIの代わりに、決めた返事を返す。送られた中身を順番に残す */
async function pretend(page: Page, reply: Reply, open = true) {
  const sent: unknown[] = [];
  await page.route("**/api/ask", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({ json: { available: open } });
      return;
    }
    sent.push(route.request().postDataJSON());
    await route.fulfill({ status: reply.status, json: { answer: reply.answer } });
  });
  await page.goto("/docs/suggestions/ask-ai");
  return sent;
}
const practice = (page: Page) => page.getByRole("region", { name: "本物のAIに頼む" });

test("the text reaches the AI only after the learner has seen what is sent", async ({ page }) => {
  const sent = await pretend(page, {
    status: 200,
    answer: "item.name === '鍵' || item.name === '傘'",
  });
  await page.getByRole("textbox", { name: "AIに頼む文" }).fill("鍵と傘を出して");
  await press(page, "送る前に確かめる");
  await expect(practice(page)).toContainText("Workers AI");
  await expect(practice(page)).toContainText("鍵と傘を出して");
  expect(sent).toEqual([]);
  await press(page, "この文をAIに送る");
  await expect(practice(page).getByRole("row", { name: /^傘/ })).toContainText("出る");
  await expect(practice(page).getByRole("row", { name: /^財布/ })).toContainText("出ない");
  expect(sent).toEqual([{ text: "鍵と傘を出して" }]);
  expect(await page.evaluate(() => JSON.stringify(Object.entries(localStorage)))).not.toContain(
    "鍵と傘",
  );
});

test("the sample answer works without sending anything", async ({ page }) => {
  const sent = await pretend(page, { status: 200, answer: "unsure" });
  await press(page, "送らずに見本の返事を見る");
  await expect(practice(page).getByRole("row", { name: /^ハンカチ/ })).toContainText("出ない");
  expect(sent).toEqual([]);
});

test("a closed counter says that nothing was sent", async ({ page }) => {
  const sent = await pretend(page, { status: 200 }, false);
  await press(page, "送る前に確かめる", "この文をAIに送る");
  await expect(practice(page).getByRole("alert")).toContainText("文は送っていません");
  expect(sent).toEqual([]);
});

const troubles: [name: string, reply: Reply, message: string][] = [
  ["the daily limit", { status: 429 }, "使い切りました"],
  ["an answer that cannot be decided", { status: 200, answer: "unsure" }, "決められない"],
  ["an unreadable answer", { status: 502 }, "届きませんでした"],
];
for (const [name, reply, message] of troubles) {
  test(`after ${name}, the draft is kept and nothing is sent again`, async ({ page }) => {
    const sent = await pretend(page, reply);
    await page.getByRole("textbox", { name: "AIに頼む文" }).fill("本はいらない");
    await press(page, "送る前に確かめる", "この文をAIに送る");
    await expect(practice(page).getByRole("alert")).toContainText(message);
    await inspect(page);
    await expect(page.getByRole("textbox", { name: "AIに頼む文" })).toHaveValue("本はいらない");
    expect(sent).toHaveLength(1);
  });
}
