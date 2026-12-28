import { globSync, readFileSync } from "node:fs";
import { basename } from "node:path";

import { expect, test } from "vite-plus/test";

import contents from "../../content/docs/history/meta.json" with { type: "json" };
import { readOrigins } from "./origins";

const stories = readOrigins();

test("技術の歴史の目次は、すべてのページを時代ごとに古い順で並べる", () => {
  const eras = import.meta.glob<{ pages: string[] }>("../../content/docs/history/*/meta.json", {
    eager: true,
    import: "default",
  });
  const listed = contents.pages
    .filter((page) => page !== "index")
    .flatMap((era) => eras[`../../content/docs/history/${era}/meta.json`]?.pages);
  expect(listed).toEqual(stories.map(({ id }) => id));
});

test("技術の歴史のページは、どれも段階か解説のページから開ける", () => {
  expect(stories.filter(({ usedIn }) => usedIn.length === 0).map(({ id }) => id)).toEqual([]);
});

test("技術の歴史のページは、どれも同じ順番で、困ったことから確かめたものまで話す", () => {
  const steps = [
    "それまでは",
    "困ったこと",
    "そこで生まれた",
    "広まった理由",
    "次の困りごと",
    "確かめたもの",
  ];
  const told = globSync("content/docs/history/*/*.mdx").map((file) => {
    const headings = [...readFileSync(file, "utf8").matchAll(/^## (.+)$/gm)].map(
      ([, name = ""]) => name,
    );
    return { page: basename(file), steps: headings.filter((heading) => steps.includes(heading)) };
  });
  expect(told.length).toBe(stories.length);
  expect(told).toEqual(told.map(({ page }) => ({ page, steps })));
});
