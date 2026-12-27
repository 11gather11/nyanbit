import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Order } from "../src/questions/2.tsx";

const products = [
  { id: 1, name: "お弁当", price: 500 },
  { id: 2, name: "お茶", price: 150 },
];
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));
const total = () => screen.getByText(/^合計/).textContent;
const count = (name: string) => screen.getByLabelText(`${name}の数`).textContent;

test("2. 選んだ数と、合計が出る", async () => {
  render(<Order products={products} />);
  expect(total()).toBe("合計 0円");
  await press("お弁当を増やす");
  await press("お弁当を増やす");
  await press("お茶を増やす");
  expect([count("お弁当"), count("お茶")]).toEqual(["2", "1"]);
  expect(total()).toBe("合計 1150円");
});

test("2. 減らすと、合計も減る", async () => {
  render(<Order products={products} />);
  await press("お弁当を増やす");
  await press("お茶を増やす");
  await press("お弁当を減らす");
  expect(total()).toBe("合計 150円");
});

test("2. 0より小さくならない", async () => {
  render(<Order products={products} />);
  await press("お茶を増やす");
  await press("お弁当を減らす");
  expect(count("お弁当")).toBe("0");
  expect(total()).toBe("合計 150円");
  await press("お弁当を増やす");
  expect(count("お弁当")).toBe("1");
});
