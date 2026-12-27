import { expect, test } from "vite-plus/test";

import { change, untouched } from "./two-files";

const written = change(untouched, { type: "write", text: "青い傘" });

test("保存せずに開き直すと、書いた文字は消える", () => {
  expect(change(written, { type: "open", path: written.open }).text).toBe("傘");
});

test("コピーを保存しても、同じ名前の元のファイルは変わらない", () => {
  const saved = change(written, { type: "save" });
  expect(change(saved, { type: "open", path: "見本 / 持ち物.txt" }).text).toBe("傘");
  expect(change(saved, { type: "open", path: "練習 / 持ち物.txt" }).text).toBe("青い傘");
});
