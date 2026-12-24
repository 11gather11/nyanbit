import { it, expect } from "vite-plus/test";

import { packedItems, meetsRequest } from "./packingModel";

it("keeps the two kinds of checked umbrella apart after filtering", () => {
  for (const rule of ["broken", "hide", "delete"] as const) {
    expect(packedItems(rule, false, "残り").map((entry) => entry.item)).toEqual(["財布", "傘"]);
    expect(packedItems(rule, true, "全部").filter((entry) => entry.item !== "傘")).toEqual([
      { item: "鍵", packed: true },
      { item: "財布", packed: false },
    ]);
    expect(meetsRequest(rule)).toBe(rule === "hide");
  }
  expect(packedItems("broken", true, "残り")).toEqual([
    { item: "財布", packed: false },
    { item: "傘", packed: true },
  ]);
  expect(packedItems("hide", true, "残り")).toEqual(packedItems("delete", true, "残り"));
  expect(packedItems("delete", true, "全部").some((entry) => entry.item === "傘")).toBe(false);
  expect(packedItems("hide", true, "全部").at(-1)).toEqual({ item: "傘", packed: true });
});
