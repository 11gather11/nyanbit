import { readFileSync } from "node:fs";

import { expect, test } from "vite-plus/test";

import { cn } from "./utils";

test("theme.css の文字の大きさは、どれも文字の色と一緒に使える", () => {
  const theme = readFileSync(new URL("../styles/theme.css", import.meta.url), "utf8");
  const sizes = [...theme.matchAll(/^ {2}--(text-[a-z]+(?:-[a-z]+)*):/gm)].map(([, size]) => size);
  expect(sizes).toContain("text-title");
  const together = sizes.map((size) => `${size} text-foreground`);
  expect(together.map((classes) => cn(classes))).toEqual(together);
});
