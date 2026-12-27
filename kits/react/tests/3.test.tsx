import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Request } from "../src/questions/3.tsx";

/** 返事をする時を、テストから決められる add */
function control() {
  const asked: string[] = [];
  const waiting: ((added: boolean) => void)[] = [];
  const add = (title: string) => {
    asked.push(title);
    return new Promise<boolean>((resolve) => waiting.push(resolve));
  };
  const answer = (added: boolean) => act(async () => waiting.shift()?.(added));
  return { add, asked, answer };
}
const input = () => screen.getByLabelText<HTMLInputElement>("困っていること");
const button = () => screen.getByRole("button", { name: "出す" });
const isDisabled = () => button().matches(":disabled");

test("3. うまくいったら、欄を空にする", async () => {
  const { add, asked, answer } = control();
  render(<Request add={add} />);
  await userEvent.type(input(), "紙が出ない");
  await userEvent.click(button());
  await answer(true);
  expect(asked).toEqual(["紙が出ない"]);
  expect(input().value).toBe("");
  expect(screen.queryByRole("alert")).toBeNull();
});

test("3. 返事を待つ間は、もう一度押せない", async () => {
  const { add, asked, answer } = control();
  render(<Request add={add} />);
  await userEvent.type(input(), "紙が出ない");
  await userEvent.click(button());
  expect(isDisabled()).toBe(true);
  await userEvent.click(button());
  expect(asked).toHaveLength(1);
  await answer(true);
  expect(isDisabled()).toBe(false);
});

test("3. だめなら「出せませんでした」と伝え、書いた文字を残す", async () => {
  const { add, answer } = control();
  render(<Request add={add} />);
  await userEvent.type(input(), "紙が出ない");
  await userEvent.click(button());
  await answer(false);
  expect(screen.getByRole("alert").textContent).toBe("出せませんでした");
  expect(input().value).toBe("紙が出ない");
  await userEvent.click(button());
  await answer(true);
  expect(screen.queryByRole("alert")).toBeNull();
});
