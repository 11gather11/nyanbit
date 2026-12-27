import assert from "node:assert/strict";
import test from "node:test";

import { extractProse, extractSentenceEntries } from "./check-copy.ts";

await test("extractSentenceEntries keeps only sentences and skips schema and short labels", () => {
  const entries = extractSentenceEntries({
    $schema: "https://inlang.com/schema/inlang-message-format",
    label: "鍵",
    terminal: "$ npm run dev\nメモを開けます:\nhttp://localhost:3000",
    intro: "書いたコードは、この画面の中だけで動きます。",
    question: "次に何を確かめますか？",
    mixed: "見出し\nここに本文が入ります。",
  });

  assert.deepEqual(entries, [
    { key: "intro", text: "書いたコードは、この画面の中だけで動きます。" },
    { key: "question", text: "次に何を確かめますか？" },
    { key: "mixed", text: "ここに本文が入ります。" },
  ]);
});

await test("教材の本文は、コードと書式の記号を除き、句点のない行も用語の検査に残す", () => {
  const source = [
    "description: 困りごとから始めます。",
    "## 見出し",
    "- **本**は[次のページ](/docs)で`item`を見ます。",
    "```js",
    "// ここは検査しません。",
    "```",
    "| --- | --- |",
    "| 本 | 出ません。 |",
    "<Playground />",
  ].join("\n");
  assert.deepEqual(
    extractProse(source).map(({ text }) => text),
    ["困りごとから始めます。", "見出し", "本は次のページでitemを見ます。", "本 出ません。"],
  );
});
