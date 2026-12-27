import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Search } from "../src/questions/4.tsx";

const names = ["会議室の鍵", "倉庫の鍵", "台車"];
const lines = () => screen.queryAllByRole("listitem").map((line) => line.textContent);

test("4. 1文字打っただけで、絞り込まれる", async () => {
  render(<Search names={names} />);
  await userEvent.type(screen.getByLabelText("名前"), "鍵");
  expect(lines()).toEqual(["会議室の鍵", "倉庫の鍵"]);
  expect(screen.queryByText("2件")).not.toBeNull();
});

test("4. 消すと、全部に戻る", async () => {
  render(<Search names={names} />);
  await userEvent.type(screen.getByLabelText("名前"), "台");
  await userEvent.clear(screen.getByLabelText("名前"));
  expect(lines()).toEqual(names);
  expect(screen.queryByText("3件")).not.toBeNull();
});

test("4. 一覧があとから増えても、絞り込んだまま正しく出る", async () => {
  const { rerender } = render(<Search names={names} />);
  await userEvent.type(screen.getByLabelText("名前"), "鍵");
  rerender(<Search names={[...names, "金庫の鍵"]} />);
  expect(lines()).toEqual(["会議室の鍵", "倉庫の鍵", "金庫の鍵"]);
  expect(screen.queryByText("3件")).not.toBeNull();
});
