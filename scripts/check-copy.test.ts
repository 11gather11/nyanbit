import assert from "node:assert/strict";
import test from "node:test";

import { extractSentenceEntries } from "./check-copy.ts";

void test("extractSentenceEntries keeps only sentences and skips schema and short labels", () => {
  const entries = extractSentenceEntries({
    $schema: "https://inlang.com/schema/inlang-message-format",
    label: "鍵",
    terminal: "$ npm run dev\nメモを開けます:\nhttp://localhost:3000",
    intro: "本は今日だけ持っていく予定で、もう図書館に返しました。",
    question: "次の相談でもまず何を聞きますか？",
    mixed: "見出し\nここに本文が入ります。",
  });

  assert.deepEqual(entries, [
    { key: "intro", text: "本は今日だけ持っていく予定で、もう図書館に返しました。" },
    { key: "question", text: "次の相談でもまず何を聞きますか？" },
    { key: "mixed", text: "ここに本文が入ります。" },
  ]);
});

void test("extractSentenceEntries joins a sentence that was split around an emphasised word", () => {
  const entries = extractSentenceEntries({
    sync_intro_part1: "ファイルを置けるサービスを",
    sync_intro_term_cloud: "クラウド",
    sync_intro_part2: "といいます。",
    ask_intro_term: "生成AI",
    ask_intro_body: "は、文章を書いてくれる道具です。",
    destination_before: "この文を",
    destination_service: "Workers AI",
    destination_after: "に渡します。",
  });
  assert.deepEqual(entries, [
    { key: "sync_intro", text: "ファイルを置けるサービスをクラウドといいます。" },
    { key: "ask_intro", text: "生成AIは、文章を書いてくれる道具です。" },
    { key: "destination", text: "この文をWorkers AIに渡します。" },
  ]);
});
