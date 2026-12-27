import assert from "node:assert/strict";
import { test } from "node:test";

import { start } from "./start.ts";

test("5. 借りられている備品は409で断り、借りている人は変わらない", async () => {
  const { db, send } = await start();
  const answer = await send("/api/items/3/borrow", { body: { due: "2027-04-10" } });
  assert.deepEqual(answer, { status: 409, data: { message: "ほかの人が借りています" } });
  const { rows } = await db.query("select borrowed_by from items where id = 3");
  assert.deepEqual(rows, [{ borrowed_by: 2 }]);
});

test("5. 2人が同時に頼んでも、借りられるのは1人", async () => {
  const { send } = await start();
  const body = { due: "2027-04-10" };
  const answers = await Promise.all([1, 2].map((as) => send("/api/items/1/borrow", { body, as })));
  assert.deepEqual(answers.map(({ status }) => status).toSorted(), [201, 409]);
});
