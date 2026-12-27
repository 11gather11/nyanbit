import { readFile } from "node:fs/promises";

import { expect, type FrameLocator } from "@playwright/test";

import { test } from "./accessibility";
import { press } from "./actions";

/** 本文に載せた答えを、見本のコードに当てはめて動かす。本文と見本がずれたら落ちる */
type Answer = {
  page: string;
  example: string;
  /** ページの中の何番目の答えか。いくつか並べると、続けて当てはめる */
  answers: number[];
  before: Record<string, string[]>;
  after: Record<string, string[]>;
  /** 答えを当てはめる前と後の両方でする操作 */
  act?: (frame: FrameLocator) => Promise<void>;
  /** 答えを当てはめた後だけできる操作 */
  use?: (frame: FrameLocator) => Promise<void>;
};
const list = "#list li";
const buy = async (frame: FrameLocator, name: string) => {
  await frame.getByLabel("買う物").fill(name);
  await frame.getByRole("button", { name: "足す" }).click();
};

const cases: Answer[] = [
  {
    page: "suggestions/practice",
    example: "shop-place",
    answers: [0],
    before: { [list]: ["牛乳", "卵", "ばんそうこう"] },
    after: { [list]: ["牛乳", "卵"] },
  },
  {
    page: "reading-code/compare",
    example: "snack",
    answers: [0],
    before: { [list]: ["あめ（120円）"] },
    after: { [list]: ["あめ（120円）", "クッキー（500円）"] },
  },
  {
    page: "reading-code/practice",
    example: "medicine",
    answers: [0, 1],
    before: { "#now li": ["白い粒", "黄色い粒", "青い粒"], "#few li": ["青い粒"] },
    after: { "#now li": ["白い粒"], "#few li": ["黄色い粒", "青い粒"] },
  },
  {
    page: "first-app/names",
    example: "shop-names",
    answers: [0],
    before: { "#result": ["牛乳を2本買う"] },
    after: { "#result": ["お茶を3本買う"] },
  },
  {
    page: "first-app/lists",
    example: "shop-lists",
    answers: [0],
    before: { [list]: ["牛乳", "卵", "パン"] },
    after: { [list]: ["・牛乳を買う", "・卵を買う", "・パンを買う"] },
  },
  {
    page: "first-app/functions",
    example: "shop-functions",
    answers: [0],
    before: { [list]: ["牛乳", "卵"] },
    after: { [list]: ["牛乳", "卵", "パン"] },
  },
  {
    page: "first-app/input",
    example: "shop-input",
    answers: [0],
    act: (frame) => buy(frame, "パン"),
    before: { [list]: ["牛乳", "卵"] },
    after: { [list]: ["牛乳", "卵", "パン"] },
  },
  {
    page: "first-app/practice",
    example: "shop-rest",
    answers: [0],
    act: async (frame) => {
      await frame.getByRole("button", { name: "まだ" }).first().click();
      await buy(frame, "パン");
      await buy(frame, "りんご");
    },
    before: { "#rest": [""] },
    after: { "#rest": ["あと3つ"] },
  },
  {
    page: "reviewing/practice",
    example: "shop-bug",
    answers: [0],
    act: (frame) => frame.getByRole("button", { name: "消す" }).last().click(),
    before: { [list]: ["卵 消す", "パン 消す"] },
    after: { [list]: ["牛乳 消す", "卵 消す"] },
  },
  {
    page: "building/practice",
    example: "books-remove",
    answers: [0, 1],
    use: (frame) => frame.getByRole("button", { name: "消す" }).first().click(),
    before: {
      "#borrowed li": ["料理の本（2027-01-10 まで） 返した", "料理の本（2027-01-20 まで） 返した"],
    },
    after: { "#borrowed li": ["料理の本（2027-01-20 まで） 返した消す"] },
  },
  {
    page: "improving/practice",
    example: "books-late",
    answers: [0],
    before: { [list]: ["犬の本", "星の本", "料理の本", "海の本"] },
    after: { [list]: ["犬の本　過ぎています", "星の本", "料理の本", "海の本"] },
  },
];

const blocks = (text: string, title: string) =>
  text
    .split(`\`\`\`js title="${title}"\n`)
    .slice(1)
    .map((rest) => rest.split("\n```")[0] ?? "");

for (const { page: address, example, answers, before, after, act, use } of cases) {
  test(`the answer on ${address} works in its example`, async ({ page }) => {
    const root = new URL("../content/", import.meta.url);
    const text = await readFile(new URL(`docs/${address}.mdx`, root), "utf8");
    let code = await readFile(new URL(`playground/${example}/script.js`, root), "utf8");
    for (const index of answers) {
      const now = blocks(text, "今の行")[index] ?? "";
      expect(code, `${address} の今の行 ${index + 1}`).toContain(now);
      code = code.replace(now, () => blocks(text, "答え")[index] ?? "");
    }

    await page.goto(`/docs/${address}`);
    const frame = page.frameLocator("iframe[title='結果']");
    const look = async (expected: Record<string, string[]>, then?: Answer["use"]) => {
      await press(page, "動かす");
      await act?.(frame);
      await then?.(frame);
      await Promise.all(
        Object.entries(expected).map(([place, texts]) =>
          expect(frame.locator(place)).toHaveText(texts),
        ),
      );
    };
    await look(before);
    await page.getByRole("textbox", { name: "script.js" }).fill(code);
    await look(after, use);
  });
}
