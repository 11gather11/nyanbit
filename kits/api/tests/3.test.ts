import assert from "node:assert/strict";
import { test } from "node:test";

import { start } from "./start.ts";

test("3. word を含む名前だけを返す", async () => {
  const { send } = await start();
  const { data } = await send(`/api/items?word=${encodeURIComponent("延長コード")}`);
  assert.deepEqual(
    data.map((item: { id: number }) => item.id),
    [2, 4],
  );
});

test("3. 記号が入っていても、ただの文字として探す", async () => {
  const { send } = await start();
  for (const word of ["'", "' or '1' = '1", "%"]) {
    assert.deepEqual(await send(`/api/items?word=${encodeURIComponent(word)}`), {
      status: 200,
      data: [],
    });
  }
});
