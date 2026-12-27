import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { StockList } from "../src/questions/1.tsx";

const items = [
  { id: 1, name: "コピー用紙", count: 3 },
  { id: 2, name: "封筒", count: 40 },
  { id: 3, name: "のり", count: 0 },
];
const lines = () => screen.queryAllByRole("listitem").map((line) => line.textContent);

// Reactは同じ注意を1度しか出さないので、最初に確かめる
test("1. 行を見分ける key を付けている", () => {
  const warned = vi.spyOn(console, "error").mockImplementation(() => {});
  render(<StockList items={items} min={3} />);
  expect(lines()).toHaveLength(3);
  expect(warned).not.toHaveBeenCalled();
  warned.mockRestore();
});

test("1. 全部を並べ、少ないものに印を付ける", () => {
  render(<StockList items={items} min={3} />);
  expect(lines()).toEqual(["コピー用紙 3個（残りわずか）", "封筒 40個", "のり 0個（残りわずか）"]);
});

test("1. 1つもなければ、そう伝える", () => {
  render(<StockList items={[]} min={3} />);
  expect(screen.queryByText("在庫はありません")).not.toBeNull();
  expect(lines()).toEqual([]);
});
