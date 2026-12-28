import { EventEmitter, once } from "node:events";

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

test("the place being read is kept when the page becomes ready, and when coming back", async ({
  page,
}) => {
  const gate = new EventEmitter();
  const scripts = once(gate, "open");
  await page.route("**/assets/*.js", async (route) => {
    await scripts;
    await route.continue();
  });
  const place = () => page.evaluate(() => Math.round(window.scrollY));
  await page.goto("/docs/start/copy", { waitUntil: "commit" });
  const field = page.getByRole("textbox", { name: "戻す練習" });
  await expect(field).toBeDisabled();
  await field.scrollIntoViewIfNeeded();
  const reading = await place();
  expect(reading).toBeGreaterThan(500);
  gate.emit("open");
  await expect(field).toBeEnabled();
  // 検索が開くのは、ルーターの準備まで終わったあと
  await page.getByRole("button", { name: "検索を開く" }).first().press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  expect(await place()).toBe(reading);

  const next = page.getByRole("link", { name: /^困りごと受付を使ってみる/ }).last();
  await next.scrollIntoViewIfNeeded();
  const left = await place();
  await next.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("困りごと受付を使ってみる");
  await expect.poll(place).toBe(0);
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("コピーして、貼る");
  await expect.poll(place).toBe(left);
});
