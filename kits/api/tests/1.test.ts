import assert from "node:assert/strict";
import { test } from "node:test";

import { start } from "./start.ts";

test("1. 備品の一覧を、番号の順で返す", async () => {
  const { send } = await start();
  const { status, data } = await send("/api/items");
  assert.equal(status, 200);
  assert.deepEqual(
    data.map((item: { id: number }) => item.id),
    [1, 2, 3, 4],
  );
});

test("1. 番号、名前、空いているかだけを返す。買った値段は出さない", async () => {
  const { send } = await start();
  const { data } = await send("/api/items");
  assert.deepEqual(data[0], { id: 1, name: "プロジェクター", available: true });
  assert.deepEqual(data[2], { id: 3, name: "台車", available: false });
});
