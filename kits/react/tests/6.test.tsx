import { act, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { Detail } from "../src/questions/6.tsx";

/** 番号ごとに、返事をする時をテストから決められる load */
function control() {
  const waiting = new Map<number, { good: (title: string) => void; bad: () => void }>();
  const load = (id: number) =>
    new Promise<{ title: string }>((resolve, reject) => {
      waiting.set(id, {
        good: (title) => resolve({ title }),
        bad: () => reject(new Error("つながりません")),
      });
    });
  return {
    load,
    good: (id: number, title: string) => act(async () => waiting.get(id)?.good(title)),
    bad: (id: number) => act(async () => waiting.get(id)?.bad()),
  };
}

test("6. 待つ間は「読み込んでいます」、届いたら題名を出す", async () => {
  const { load, good } = control();
  render(<Detail id={1} load={load} />);
  expect(screen.queryByText("読み込んでいます")).not.toBeNull();
  await good(1, "紙が出ない");
  expect(screen.queryByText("紙が出ない")).not.toBeNull();
  expect(screen.queryByText("読み込んでいます")).toBeNull();
});

test("6. 失敗したら「読み込めませんでした」", async () => {
  const { load, bad } = control();
  render(<Detail id={1} load={load} />);
  await bad(1);
  expect(screen.queryByText("読み込めませんでした")).not.toBeNull();
});

test("6. 番号が変わったら、読み込み直す。待つ間に前の題名を出さない", async () => {
  const { load, good } = control();
  const { rerender } = render(<Detail id={1} load={load} />);
  await good(1, "紙が出ない");
  rerender(<Detail id={2} load={load} />);
  expect(screen.queryByText("紙が出ない")).toBeNull();
  expect(screen.queryByText("読み込んでいます")).not.toBeNull();
  await good(2, "電話が鳴らない");
  expect(screen.queryByText("電話が鳴らない")).not.toBeNull();
});

test("6. 前に見た番号へ戻っても、読み込み終わるまでは題名を出さない", async () => {
  const { load, good } = control();
  const { rerender } = render(<Detail id={1} load={load} />);
  await good(1, "紙が出ない");
  rerender(<Detail id={2} load={load} />);
  rerender(<Detail id={1} load={load} />);
  expect(screen.queryByText("紙が出ない")).toBeNull();
  await good(1, "紙が出ない（追記あり）");
  expect(screen.queryByText("紙が出ない（追記あり）")).not.toBeNull();
});

test("6. 前の番号の返事が、あとから届いても混ざらない", async () => {
  const { load, good } = control();
  const { rerender } = render(<Detail id={1} load={load} />);
  rerender(<Detail id={2} load={load} />);
  await good(2, "電話が鳴らない");
  await good(1, "紙が出ない");
  expect(screen.queryByText("電話が鳴らない")).not.toBeNull();
  expect(screen.queryByText("紙が出ない")).toBeNull();
});
