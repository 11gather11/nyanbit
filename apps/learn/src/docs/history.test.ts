import { expect, test } from "vite-plus/test";

import { changed, record } from "./history";

test("コミットに入るのは、ステージに選んだ変更だけ", () => {
  const staged = record(changed, { type: "stage", file: "index.html" });
  expect(record(staged, { type: "commit" })).toEqual({
    "index.html": "recorded",
    "style.css": "work",
  });
});

test("変更を元に戻しても、記録した変更は残る", () => {
  const staged = record(changed, { type: "stage", file: "index.html" });
  const committed = record(staged, { type: "commit" });
  expect(record(committed, { type: "discard", file: "style.css" })["index.html"]).toBe("recorded");
});
