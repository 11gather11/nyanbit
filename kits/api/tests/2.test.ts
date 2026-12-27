import assert from "node:assert/strict";
import { test } from "node:test";

import { start } from "./start.ts";

test("2. 番号の備品を1つ返す", async () => {
  const { send } = await start();
  const { status, data } = await send("/api/items/3");
  assert.equal(status, 200);
  assert.deepEqual(data, { id: 3, name: "台車", available: false });
});

test("2. ない番号は404", async () => {
  const { send } = await start();
  assert.deepEqual(await send("/api/items/99"), {
    status: 404,
    data: { message: "備品が見つかりません" },
  });
});

test("2. 番号ではない文字も404", async () => {
  const { send } = await start();
  for (const id of ["abc", "1.5", "99999999999999999999"]) {
    const { status, data } = await send(`/api/items/${id}`);
    assert.deepEqual([status, data.message], [404, "備品が見つかりません"], id);
  }
});
