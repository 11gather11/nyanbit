import assert from "node:assert/strict";
import { test } from "node:test";

import { forEachInOrder } from "./in-order.ts";

await test("visits the next item only after the previous one finishes, and stops at a failure", async () => {
  const calls: string[] = [];
  const visit = forEachInOrder(["a", "b", "c"], async (item, index) => {
    calls.push(item);
    await Promise.resolve();
    if (index === 1) throw new Error("stop");
    calls.push(String(index));
  });
  await assert.rejects(visit, /stop/);
  assert.deepEqual(calls, ["a", "0", "b"]);
});
