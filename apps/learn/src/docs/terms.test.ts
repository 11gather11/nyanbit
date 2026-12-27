import { expect, test } from "vite-plus/test";

import { splitTerms } from "./terms";

const found = (text: string, seen = new Set<string>()) =>
  splitTerms(text, seen).flatMap((piece) => (typeof piece === "string" ? [] : [piece.text]));

test("長い言葉を優先する", () => {
  expect(found("生成AIに頼む")).toEqual(["生成AI"]);
});
test("別の言葉の一部には付けない", () => {
  expect(found("バーコードを読む。無条件で通す。AIRを使う")).toEqual([]);
});
test("同じ段落では最初の1回だけ付ける", () => {
  expect(found("コードを読む。コードを直す")).toEqual(["コード"]);
});
test("元の文を変えない", () => {
  const text = "AIが書いたコードの条件を読む。";
  const pieces = splitTerms(text, new Set());
  expect(pieces.map((p) => (typeof p === "string" ? p : p.text)).join("")).toBe(text);
});
