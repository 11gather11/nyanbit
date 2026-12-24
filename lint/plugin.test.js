import { test } from "node:test";

import { checkCases } from "./test-helper.js";

const registration = "no-test-timeout-or-unreasoned-skip";
const clock = "no-wall-clock-in-tests";
const frame = "no-frame-waits-in-browser-tests";
const reason = "require-suppression-reason";
const cases = [
  { file: "each.ts", code: "for (const id of ids) await remove(id)", rule: "no-await-per-item" },
  {
    file: "pages-per-item.ts",
    code: "for (const id of ids) { do { page = await list(id) } while (page.next) }",
    rule: "no-await-per-item",
  },
  {
    file: "dependent.ts",
    code: "do { page = await list(page.next) } while (page.next); for (;;) { if (!(await take())) break }",
  },
  {
    file: "outside.ts",
    code: "for (const id of await listIds()) jobs.push(async () => { await remove(id) }); for await (const part of stream) await write(part)",
  },
  {
    file: "apps/learn/e2e/actions.ts",
    code: "await page.waitForTimeout(100)",
    rule: "no-real-time-wait-in-tests",
  },
  {
    file: "forever.test.ts",
    code: "for(;;){if(await ready()) break}",
    rule: "no-polling-loop-in-tests",
  },
  { file: "events.test.ts", code: "while(!done) {done=await socket.next()}" },
  { file: "worker.test.ts", code: "await scheduler.wait(1)", rule: "no-real-time-wait-in-tests" },
  { file: "fixed.test.ts", code: "new Date(0); Date.parse(text); Date.UTC(2000,1,1)" },
  { file: "now.test.ts", code: "globalThis.Date.now()", rule: clock },
  { file: "perf.spec.ts", code: "window.performance['now']()", rule: clock },
  { file: "date.test.ts", code: "new Date()", rule: clock },
  { file: "process.test.ts", code: "process.hrtime.bigint()", rule: clock },
  { file: "live.ts", code: "new Date(); performance.now(); scheduler.wait(1)" },
  { file: "untracked.test.ts", code: "test.skip('x',f)", rule: registration },
  { file: "tracked.test.ts", code: "// quarantine: #42 upstream bug\ntest.skip('x',f)" },
  { file: "why.test.ts", code: "// quarantine: #42\nit.todo('x')", rule: registration },
  { file: "focus.test.ts", code: "describe.only('x',f)", rule: registration },
  { file: "named.test.ts", code: "fit.getClientRects(); test.each([1,2])('x',f)" },
  { file: "hook.test.ts", code: "beforeEach(f, 30000)", rule: registration },
  { file: "retry.test.ts", code: "test.each([1,2])('x',{retry:2},f)", rule: registration },
  { file: "timeout.test.ts", code: "it('x', f, 10000)", rule: registration },
  { file: "config.test.ts", code: "vi.setConfig({testTimeout:10})", rule: registration },
  { file: "config.spec.ts", code: "test.describe.configure({retries:2})", rule: registration },
  { file: "long.spec.ts", code: "test.setTimeout(90000)", rule: registration },
  {
    file: "table.test.ts",
    code: "for(const row of data) it(row.name, f)",
    rule: "no-test-in-loop",
  },
  { file: "table.spec.ts", code: "for(const row of data) test(row.name, f)" },
  { file: "raf.test.tsx", code: "await new Promise(requestAnimationFrame)", rule: frame },
  {
    file: "wrapped.test.tsx",
    code: "await new Promise(done=>window.requestAnimationFrame(done))",
    rule: frame,
  },
  { file: "transition.spec.ts", code: "el.addEventListener('transitionend', done)", rule: frame },
  {
    file: "resize.test.tsx",
    code: "el.addEventListener('resize',fn); await waitFor(ready)",
  },
  {
    file: "silence.js",
    code: "// oxlint-disable-next-line no-console\nconsole.log(1)",
    rule: reason,
  },
  { file: "type.ts", code: "// @ts-expect-error\nfoo()", rule: reason },
  { file: "justified.ts", code: "// @ts-expect-error: rejected input\nfoo()" },

  {
    file: "playwright.spec.ts",
    code: "page.waitFor(ready, {timeout: 50})",
  },
  {
    file: "explicit-sleep.spec.js",
    code: "async function check(page) { await page.waitForTimeout(50) }",
    rule: "no-real-time-wait-in-tests",
  },
  {
    file: "wrapped-sleep.test.ts",
    code: "const slept = new Promise((done) => globalThis.setTimeout(done, 50))",
    rule: "no-real-time-wait-in-tests",
  },
  {
    file: "imported-sleep.test.js",
    code: "import { setTimeout as sleep } from 'node:timers/promises'; sleep(50)",
    rule: "no-real-time-wait-in-tests",
  },
  {
    file: "namespace-sleep.test.js",
    code: "import * as time from 'node:timers/promises'; time['setImmediate']()",
    rule: "no-real-time-wait-in-tests",
  },
  {
    file: "manual-poll.test.js",
    code: "async function check(ready) { while (!ready()) await Promise.resolve() }",
    rule: "no-polling-loop-in-tests",
  },
  {
    file: "bounded-poll.test.js",
    code: `async function check(ready) {
      for (let attempt = 0; attempt < 3; attempt++) {
        if (ready()) break
        await Promise.resolve()
      }
    }`,
    rule: ["no-await-per-item", "no-polling-loop-in-tests"],
  },
  {
    file: "timer-event.test.js",
    code: `async function check(vi, callback, done) {
      vi.useFakeTimers()
      setTimeout(callback, 50)
      await vi.advanceTimersByTimeAsync(50)
      await done
    }`,
  },
  {
    file: "fixed-count.test.js",
    code: "async function flush() { for (let i = 0; i < 3; i++) await Promise.resolve() }",
    rule: "no-await-per-item",
  },
  {
    file: "supported-poll.test.js",
    code: "async function check(expect, ready) { await expect.poll(ready).toBe(true) }",
  },
  {
    file: "production.js",
    code: "const slept = new Promise((done) => setTimeout(done, 50))",
  },
  {
    file: "catalog.tsx",
    code: "const slept = new Promise((done) => setTimeout(done, 50))",
  },
];

await test("テストの待機、時計、登録方法と抑制理由を検査する", () => checkCases(cases));
