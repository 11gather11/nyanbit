import { runInNewContext } from "node:vm";

import { expect, it } from "vite-plus/test";

import { holds, inWords, linesOf, parse, readCode } from "./condition.ts";

const items = ["鍵", "本", "傘"].flatMap((name) =>
  ["毎日", "今日だけ"].map((when) => ({ name, when })),
);

it.each([
  "item.when === '毎日'",
  'item.name !== "本"',
  "item.name != '本' && item.name !== '傘'",
  "item.when === '毎日' || item.name === '本' && item.name !== '傘'",
  "(item.when === '毎日' || item.name === '傘') && item.name !== '鍵'",
  "item.when !== '今日だけ' &&\n  (item.name !== '本')",
])("picks the same items as JavaScript would for %s", (code) => {
  const condition = parse(code);
  expect(condition && items.filter((item) => holds(condition, item))).toEqual(
    items.filter((item) => runInNewContext(code, { item })),
  );
});

it.each([
  [" item.when === '毎日'\n"],
  ["item.when === '毎日';"],
  ["```js\nitem.when === '毎日'\n```"],
  ["items.filter((item) => item.when === '毎日')"],
  ["```javascript\nitems.filter(item => item.when === '毎日');\n```"],
])("finds the condition the AI wrote in %j", (reply) => {
  expect(readCode(reply)).toBe("item.when === '毎日'");
});

it.each([
  "",
  "毎日の物だけを出します",
  "item.when === '毎日' です",
  "fetch('https://example.com')",
  "item.when = '毎日'",
  "item.constructor === '毎日'",
  "item.when === '毎日' &&",
  "(item.when === '毎日'",
  "item.when === '毎日')",
  "item.when === item.name",
  "!item.name",
  "item.name === '\\u672c'",
  "item.name !== '本' && ".repeat(20) + "item.when === '毎日'",
])("refuses to run %j", (reply) => {
  expect(readCode(reply)).toBeUndefined();
});

it("keeps the grouping when it puts the code into words", () => {
  const condition = parse("(item.when === '毎日' || item.name === '傘') && item.name !== '鍵'");
  expect(condition && inWords(condition)).toBe(
    "（いつ使うかが「毎日」である、または、名前が「傘」である）、かつ、名前が「鍵」ではない",
  );
});

it("breaks a long condition into lines without changing what it does", () => {
  const code = "(item.when==='毎日' || item.name === '傘')\n && item.name !== '鍵'";
  expect(linesOf(code)).toEqual([
    "(item.when === '毎日' ||",
    "item.name === '傘') &&",
    "item.name !== '鍵'",
  ]);
  expect(parse(linesOf(code).join("\n"))).toEqual(parse(code));
});
