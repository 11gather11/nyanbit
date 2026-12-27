import type { Root } from "mdast";
import { VFile } from "vfile";
import { expect, test } from "vite-plus/test";

import { chapterOf } from "./chapters";
import { remarkChapters } from "./remark-chapters";

function render(text: string, url?: string, path = "content/docs/files/index.mdx") {
  const words = { type: "text" as const, value: text };
  const tree: Root = {
    type: "root",
    children: [
      {
        type: "paragraph",
        children: [url ? { type: "link" as const, url, children: [words] } : words],
      },
    ],
  };
  remarkChapters()(tree, new VFile({ path }));
  return words.value;
}

test("章へのリンクに、今の並びの番号が入る", () => {
  expect(render("第?章", "/docs/listening/try")).toBe(`第${chapterOf("listening")?.number}章`);
});

test("手で書いた番号と、まだ習っていない章へのリンクがあれば止まる", () => {
  expect(() => render("第4章で変えました")).toThrow("番号は書かず");
  expect(() => render("4章で変えました")).toThrow("番号は書かず");
  expect(() => render("第四章で変えました")).toThrow("番号は書かず");
  expect(() => render("第2部で変えました")).toThrow("番号は書かず");
  expect(() => render("第?章で変えました")).toThrow("リンクの中");
  expect(() => render("第?章", "/docs/building")).toThrow("まだ習っていない章");
  expect(() => render("続き", "../building", "content/docs/files/copy.mdx")).toThrow(
    "まだ習っていない章",
  );
});
