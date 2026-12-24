import { runInNewContext } from "node:vm";

import { expect, it } from "vite-plus/test";

import {
  basic,
  choices,
  code,
  connected,
  filledIn,
  fits,
  repairs,
  shows,
  trialItem,
  type Item,
  type Plan,
} from "./model";

const names = ["鍵", "財布", "本", "ハンカチ", "傘", "手紙"] as const;
const every: Item[] = names.flatMap((name) => [
  { name, when: "毎日" },
  { name, when: "今日だけ" },
]);
const plans: [Plan][] = [[["本"]], [["本", "ハンカチ"]], [["本", "手紙", "鍵"]], ["daily"]];

it.each(plans)("runs exactly the code shown for %j", (plan) => {
  const shown: unknown = runInNewContext(`items.filter(item => ${code(plan).join("\n")})`, {
    items: every,
  });
  expect(shown).toEqual(every.filter((item) => shows(plan, item)));
  expect(every.map((item) => runInNewContext(filledIn(plan, item)) as unknown)).toEqual(
    every.map((item) => shows(plan, item)),
  );
});
it.each<[Plan, string[]]>([
  [["本"], ["鍵", "財布", "ハンカチ", "傘", "手紙"]],
  [
    ["本", "ハンカチ"],
    ["鍵", "財布", "傘", "手紙"],
  ],
  ["daily", []],
])("%j works for the first memo, but wrongly shows %j when used only today", (plan, wrong) => {
  expect(basic.every((item) => fits(plan, item))).toBe(true);
  const once = names.map((name) => ({ name, when: "今日だけ" }) as const);
  expect(once.filter((item) => !fits(plan, item)).map((item) => item.name)).toEqual(wrong);
});
it("accepts only conversations that the choices can produce", () => {
  expect(choices("regardless")).toEqual([]);
  expect(connected([])).toBe(true);
  expect(connected(["book", "handkerchief", "regardless"])).toBe(true);
  expect(connected(["handkerchief"])).toBe(false);
  expect(connected(["everyday", "when"])).toBe(false);
});
it("tries an item whose name the plan has not been told about", () => {
  expect(trialItem(["book"])).toBe("ハンカチ");
  expect(trialItem(["book", "handkerchief"])).toBe("傘");
});
it("names the item that was found, and does not offer to remove one that is already missing", () => {
  const [first, second] = repairs(["本"], { name: "手紙", when: "今日だけ" });
  expect(first).toEqual({ text: "手紙も消して", plan: ["本", "手紙"] });
  expect(second?.plan).toBe("daily");
  expect(repairs(["本"], { name: "本", when: "毎日" }).map((request) => request.plan)).toEqual([
    "daily",
  ]);
});
