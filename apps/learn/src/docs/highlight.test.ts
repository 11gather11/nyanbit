import { rehypeCode } from "fumadocs-core/mdx-plugins";
import { VFile } from "vfile";
import { expect, test } from "vite-plus/test";

import { forEachInOrder } from "../../../../scripts/in-order.ts";
import { highlighting } from "./highlight";

type Root = Parameters<ReturnType<typeof rehypeCode>>[0];

const block = (lang: string, value: string): Root => ({
  type: "root",
  children: [
    {
      type: "element",
      tagName: "pre",
      properties: {},
      children: [
        {
          type: "element",
          tagName: "code",
          properties: { className: [`language-${lang}`] },
          children: [{ type: "text", value }],
        },
      ],
    },
  ],
});

/** 1つの組み立ての中で、渡した順に色を付ける */
async function paint(...pages: Root[]) {
  const color = rehypeCode(highlighting);
  await forEachInOrder(pages, async (page) => {
    await color(page, new VFile(), () => undefined);
  });
}

test("HTML の中の JavaScript は、先に別のコードを処理していても、いなくても同じ色になる", async () => {
  const html = "<script>\n  document.forms[0].submit();\n</script>\n";
  const alone = block("html", html);
  await paint(alone);
  const later = block("html", html);
  await paint(block("js", "let count = 0;"), later);
  expect(alone).toEqual(later);
});

test("一覧にない言葉のコードは、ページを作れない", async () => {
  await expect(paint(block("cobol", "STOP RUN."))).rejects.toThrow("cobol");
});
