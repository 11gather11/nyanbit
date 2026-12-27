import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Checklist } from "../src/questions/5.tsx";

const tasks = () => [
  { id: 1, name: "電気を消す" },
  { id: 2, name: "鍵を閉める" },
  { id: 3, name: "窓を閉める" },
];
const note = (name: string) => screen.getByLabelText<HTMLInputElement>(`${name}のメモ`);
const finish = (name: string) =>
  userEvent.click(screen.getByRole("button", { name: `${name}を終える` }));

test("5. 上を終えても、下のメモはその行に残る", async () => {
  render(<Checklist first={tasks()} />);
  await userEvent.type(note("鍵を閉める"), "裏口も");
  await finish("電気を消す");
  expect(note("鍵を閉める").value).toBe("裏口も");
  expect(note("窓を閉める").value).toBe("");
  expect(screen.queryByLabelText("電気を消すのメモ")).toBeNull();
});

test("5. 渡されたもとの一覧を、書き換えない", async () => {
  const first = tasks();
  render(<Checklist first={first} />);
  await finish("電気を消す");
  expect(first).toEqual(tasks());
});
