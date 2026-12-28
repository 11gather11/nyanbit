import { expect } from "@playwright/test";

import { forEachInOrder } from "../../../scripts/in-order.ts";
import { inspect, test } from "./accessibility";

test("the top page leads to the first thing to try", async ({ page }) => {
  await page.goto("/");
  await inspect(page);
  const start = page.getByRole("link", { name: "段階1から歩き始める" });
  await expect(start).toBeInViewport({ ratio: 1 });
  await start.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("MacBookでこのページを開く");
  await page.getByRole("link", { name: "つくりみち" }).first().press("Enter");
  await expect(page).toHaveURL(/\/$/);
});

test("unknown addresses return a useful 404 page", async ({ page }) => {
  await forEachInOrder(["/missing", "/docs/missing"], async (path) => {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.getByRole("heading", { name: "ページが見つかりません" })).toBeVisible();
    await expect(page.getByRole("link", { name: "教材を開く" })).toHaveAttribute("href", "/");
  });
});
