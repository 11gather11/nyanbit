import { expect, it } from "vite-plus/test";

import { packedItems } from "./packing";

it("shows the same rest for both fixes, but only the hiding one keeps the record", () => {
  expect(packedItems("hide", true, "残り")).toEqual(packedItems("delete", true, "残り"));
  expect(packedItems("hide", true, "全部").at(-1)).toEqual({ item: "傘", packed: true });
  expect(packedItems("delete", true, "全部").some((entry) => entry.item === "傘")).toBe(false);
});
