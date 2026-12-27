import assert from "node:assert/strict";
import { test } from "node:test";

import { start } from "./start.ts";

test("4. 借りると、空いていないと出る", async () => {
  const { send } = await start();
  const answer = await send("/api/items/1/borrow", { body: { due: "2027-04-10" } });
  assert.deepEqual(answer, { status: 201, data: { message: "借りました" } });
  assert.equal((await send("/api/items/1")).data.available, false);
});

test("4. 頼んだ人と、返す日を残す", async () => {
  const { db, send } = await start();
  await send("/api/items/2/borrow", { body: { due: "2027-05-01" }, as: 2 });
  const { rows } = await db.query("select borrowed_by, due::text from items where id = 2");
  assert.deepEqual(rows, [{ borrowed_by: 2, due: "2027-05-01" }]);
});

test("4. 今日返すのはよい", async () => {
  const { send } = await start();
  assert.equal((await send("/api/items/1/borrow", { body: { due: "2027-04-01" } })).status, 201);
});

test("4. 返す日がおかしければ400で断り、借りたことにしない", async () => {
  const { send } = await start();
  for (const due of [
    "2027-03-31",
    "来週",
    "",
    20270410,
    null,
    "2027-06-31",
    "2027-13-01",
    undefined,
  ]) {
    assert.equal((await send("/api/items/1/borrow", { body: { due } })).status, 400, String(due));
  }
  assert.equal((await send("/api/items/1")).data.available, true);
});

test("4. ない備品は404", async () => {
  const { send } = await start();
  const answer = await send("/api/items/99/borrow", { body: { due: "2027-04-10" } });
  assert.deepEqual(answer, { status: 404, data: { message: "備品が見つかりません" } });
});
