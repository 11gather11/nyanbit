import assert from "node:assert/strict";
import { test } from "node:test";

import { start } from "./start.ts";

test("7. 借りたら、誰が何をいつまで借りたかを知らせる", async () => {
  const sent: string[] = [];
  const { send } = await start({ notify: async (text) => void sent.push(text) });
  await send("/api/items/1/borrow", { body: { due: "2027-04-10" } });
  await send("/api/items/2/borrow", { body: { due: "2027-05-01" }, as: 2 });
  assert.deepEqual(sent, [
    "青木さんが、プロジェクターを2027-04-10まで借りました",
    "馬場さんが、延長コード 5mを2027-05-01まで借りました",
  ]);
});

test("7. 断ったときは、知らせない", async () => {
  const sent: string[] = [];
  const { send } = await start({ notify: async (text) => void sent.push(text) });
  const answer = await send("/api/items/3/borrow", { body: { due: "2027-04-10" } });
  assert.equal(answer.status, 409);
  assert.deepEqual(sent, []);
});

test("7. 知らせに失敗しても、借りたことは変わらない", async (t) => {
  t.mock.method(console, "error", () => {});
  const { send } = await start({
    notify: async () => {
      throw new Error("チャットにつながりません");
    },
  });
  const answer = await send("/api/items/1/borrow", { body: { due: "2027-04-10" } });
  assert.deepEqual(answer, { status: 201, data: { message: "借りました" } });
  assert.equal((await send("/api/items/1")).data.available, false);
});
