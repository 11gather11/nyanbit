import assert from "node:assert/strict";
import { test } from "node:test";

import { start } from "./start.ts";

test("8. 思わぬ失敗でも、中の事情を見せずに500を返し、記録は残す", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  const { db, send } = await start();
  await db.query("drop table items");
  assert.deepEqual(await send("/api/items"), {
    status: 500,
    data: { message: "サーバーで問題が起きました。時間をおいて試してください" },
  });
  assert.match(String(log.mock.calls[0]?.arguments), /items/);
});
