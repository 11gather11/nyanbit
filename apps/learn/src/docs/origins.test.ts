import { expect, test } from "vite-plus/test";

import { readOrigins } from "./origins";

test("技術の話は、どれも形が正しく、段階か解説のページから読める", () => {
  const stories = readOrigins();
  expect(stories.length).toBeGreaterThan(60);
  expect(stories.filter(({ page }) => !page).map(({ id }) => id)).toEqual([]);
});
