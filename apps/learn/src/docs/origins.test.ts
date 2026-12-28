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
