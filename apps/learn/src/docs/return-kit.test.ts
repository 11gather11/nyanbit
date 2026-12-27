import { readFile } from "node:fs/promises";

import { expect, test } from "vite-plus/test";

const curriculum = new URL("../../../../docs/curriculum/", import.meta.url);
const pages = new URL("../../content/docs/chapter-9/", import.meta.url);
const read = (path: string, base: URL) => readFile(new URL(path, base), "utf8");

/** 本文の、題名が付いたコード */
function codeIn(page: string, title: string) {
  const code = page.split(`\`\`\`js title="${title}"\n`)[1]?.split("\n```")[0];
  if (code === undefined) throw new Error(`コードがありません: ${title}`);
  return code;
}
/** コードの中の、名前が付いた動きを1つ取り出す */
function part(code: string, name: string) {
  const found = new RegExp(`function ${name}\\(.*?\\n}`, "s").exec(code)?.[0];
  if (found === undefined) throw new Error(`function ${name} がありません`);
  return found;
}

test("第9章の手順どおりに直すと、完成見本と同じコードになる", async () => {
  const [start, finished, save, fail] = await Promise.all([
    read("part-3/nyanbit-return/memo.js", curriculum),
    read("part-3/nyanbit-return/完成見本/memo.js", curriculum),
    read("save.mdx", pages),
    read("fail.mdx", pages),
  ]);
  const added = codeIn(save, "memo.js");
  let code = start.replace(codeIn(save, "変える前"), () => codeIn(save, "変えた後"));
  code = code.replace(part(code, "add"), () => part(added, "add"));
  code = code.replace(part(code, "toggle"), () => part(added, "toggle"));
  code = code.replace(part(code, "save"), () => part(codeIn(fail, "memo.js"), "save"));
  expect(code).toBe(finished);
});

test("サーバーは、第4章で動かしたものと同じ", async () => {
  expect(await read("part-3/nyanbit-return/server.js", curriculum)).toBe(
    await read("part-2/nyanbit-memo/server.js", curriculum),
  );
});
