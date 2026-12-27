import { expect, test } from "vite-plus/test";

import { monday, plans, type Plan } from "./tickets";

const ids = (plan: Plan) => plans[plan](monday).map(({ id }) => id);

test("「急ぎを上に」だけでは、終わった急ぎがいちばん上に来る", () => {
  expect(ids("urgent").slice(0, 3)).toEqual([4, 8, 11]);
});
test("終わったものを消すと、パスワードの依頼が終わったか確かめられない", () => {
  expect(ids("hide")).not.toContain(9);
  expect(ids("hide").slice(0, 2)).toEqual([8, 11]);
});
test("終わったものを下にすれば、残っている急ぎが上に来て、何も消えない", () => {
  expect(ids("rest").slice(0, 2)).toEqual([8, 11]);
  expect(ids("rest").slice(-3)).toEqual([4, 1, 9]);
  expect(ids("rest")).toHaveLength(monday.length);
});
