import { readFileSync } from "node:fs";

import { expect, test } from "vite-plus/test";

import contents from "../../content/docs/history/meta.json" with { type: "json" };
import { readOrigins } from "./origins";

const stories = readOrigins();

test("技術の歴史の目次は、すべてのページを古い順に並べる", () => {
  const listed = contents.pages.filter((page) => !page.startsWith("---") && page !== "index");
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
  const told = stories.map(({ id }) => {
    const text = readFileSync(`content/docs/history/${id}.mdx`, "utf8");
    const headings = [...text.matchAll(/^## (.+)$/gm)].map(([, heading = ""]) => heading);
    return { id, steps: headings.filter((heading) => steps.includes(heading)) };
  });
  expect(told).toEqual(stories.map(({ id }) => ({ id, steps })));
});
