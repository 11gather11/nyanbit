import { expect, type Page } from "@playwright/test";

import { forEachInOrder } from "../../../scripts/in-order.ts";
import { inspect } from "./accessibility";

export const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: typeof name === "string" });
export function press(page: Page, ...names: (string | RegExp)[]) {
  return forEachInOrder(names, async (name) => {
    const control = button(page, name);
    await expect(control).toBeVisible();
    await expect(control).toBeEnabled();
    await inspect(page);
    await control.press("Enter");
    await expect(page.getByRole("main")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await inspect(page);
  });
}
