import { expect } from "@playwright/test";

import { forEachInOrder } from "../../../scripts/in-order.ts";
import { inspect, test } from "./accessibility";

test("the top page leads to the playground and back", async ({ page }) => {
  await page.goto("/");
  await inspect(page);
  await page.getByRole("link", { name: "コードを書く広場" }).press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("コードを書く広場");
  await page.getByRole("link", { name: "Nyanbit" }).first().press("Enter");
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
