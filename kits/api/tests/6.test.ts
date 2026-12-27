import assert from "node:assert/strict";
import { test } from "node:test";

import { start } from "./start.ts";

test("6. 借りた人が返せる", async () => {
  const { send } = await start();
  const answer = await send("/api/items/3/return", { body: {}, as: 2 });
  assert.deepEqual(answer, { status: 200, data: { message: "返しました" } });
  assert.equal((await send("/api/items/3")).data.available, true);
});

test("6. 総務も、代わりに返せる", async () => {
  const { send } = await start();
  assert.equal((await send("/api/items/3/return", { body: {}, as: 3 })).status, 200);
});

test("6. ほかの人には返せない", async () => {
  const { send } = await start();
  assert.equal((await send("/api/items/3/return", { body: {}, as: 1 })).status, 403);
  assert.equal((await send("/api/items/3")).data.available, false);
});

test("6. 誰も借りていなければ409、ない備品は404", async () => {
  const { send } = await start();
  assert.equal((await send("/api/items/1/return", { body: {} })).status, 409);
  assert.equal((await send("/api/items/99/return", { body: {} })).status, 404);
});
