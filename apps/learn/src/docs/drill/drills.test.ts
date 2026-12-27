import { createContext, runInContext } from "node:vm";

import { expect, test } from "vite-plus/test";

import { drills } from "./drills";
import { isVisible, readVerdict, withChecks, type Verdict } from "./parse";

function run(code: string, checks: string) {
  const verdicts: Verdict[] = [];
  const log = (text: unknown) => {
    const verdict = readVerdict(String(text));
    if (verdict) verdicts.push(verdict);
  };
  runInContext(`"use strict";${withChecks(code, checks)}`, createContext({ console: { log } }));
  return verdicts;
}
const failed = (code: string, checks: string) => run(code, checks).filter(({ ok }) => !ok);

// 画面を見る問題は、本物のブラウザが要るので e2e で確かめる
test.for(Object.entries(drills).filter(([, drill]) => !isVisible(drill)))(
  "%s は、答えなら全部通り、書きかけとよくある間違いは通らない",
  ([, { start, answer, mistakes, checks }]) => {
    expect(failed(answer, checks)).toEqual([]);
    expect(run(answer, checks).length).toBeGreaterThan(1);
    for (const wrong of [start, ...mistakes]) expect(failed(wrong, checks), wrong).not.toEqual([]);
  },
);

test("項目の順番が違っても合格し、NaN と null は区別する", () => {
  const code = "const get = () => ({ b: 2, a: 1 });";
  expect(failed(code, 'check("順番", get, { a: 1, b: 2 });')).toEqual([]);
  expect(failed("", 'check("数ではない", () => NaN, null);')).toHaveLength(1);
  expect(failed("", 'check("並び", () => [1, 2], [2, 1]);')).toHaveLength(1);
});
