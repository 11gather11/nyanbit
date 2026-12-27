import { createContext, runInContext } from "node:vm";

import { expect, test } from "vite-plus/test";

import { drills, readVerdict, withChecks, type Verdict } from "./drills";

function run(code: string, checks: string) {
  const verdicts: Verdict[] = [];
  const log = (text: unknown) => {
    const verdict = readVerdict(String(text));
    if (verdict) verdicts.push(verdict);
  };
  runInContext(`"use strict";${withChecks(code, checks)}`, createContext({ console: { log } }));
  return verdicts;
}

test.for(Object.entries(drills))("%s は、答えなら全部通り、最初のままでは通らない", ([, drill]) => {
  const answered = run(drill.answer, drill.checks);
  expect(answered.filter(({ ok }) => !ok)).toEqual([]);
  expect(answered.length).toBeGreaterThan(1);
  expect(run(drill.start, drill.checks).some(({ ok }) => !ok)).toBe(true);
});
