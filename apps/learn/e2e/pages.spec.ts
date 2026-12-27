import { expect } from "@playwright/test";

import { forEachInOrder } from "../../../scripts/in-order.ts";
import { inspect, test } from "./accessibility";

test("the top page has one way in, and it opens chapter 1", async ({ page }) => {
  await page.goto("/");
  await inspect(page);
  const start = page.getByRole("link", { name: "第1章から読む" });
  await expect(start).toBeInViewport({ ratio: 1 });
  await start.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("返した本がメモに残っている");
  await page.getByRole("link", { name: "Nyanbit" }).first().press("Enter");
  await expect(page).toHaveURL(/\/$/);
});

test("unknown addresses, the removed lessons among them, return a useful 404 page", async ({
  page,
}) => {
  await forEachInOrder(
    ["/missing", "/learn/tomorrow", "/course", "/docs/missing"],
    async (path) => {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(404);
      await expect(page.getByRole("heading", { name: "ページが見つかりません" })).toBeVisible();
      await expect(page.getByRole("link", { name: "教材を開く" })).toHaveAttribute("href", "/");
    },
  );
});
