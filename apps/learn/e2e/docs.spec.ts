import { expect } from "@playwright/test";
import { strFromU8, unzipSync } from "fflate";

import { breakApp } from "../../../scripts/broken-app.ts";
import { forEachInOrder } from "../../../scripts/in-order.ts";
import { assemble, kit, starter } from "../../../scripts/lesson-app.ts";
import { inspect, test } from "./accessibility";
import { press } from "./actions";

test("every page listed in the contents opens and can be read on a phone", async ({ page }) => {
  await page.goto("/docs");
  await page.getByRole("button", { name: "目次を開く" }).press("Enter");
  const paths = await page
    .locator("a[href^='/docs']")
    .evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute("href") ?? ""))]);
  expect(paths.length).toBeGreaterThan(2);
  await forEachInOrder(paths, async (path) => {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      path,
    ).toBe(true);
    const scales = await page.locator(".diagram svg:visible").evaluateAll((drawings) =>
      drawings.map((drawing) => {
        const natural = Number(drawing.getAttribute("viewBox")?.split(" ")[2]);
        return drawing.getBoundingClientRect().width / natural;
      }),
    );
    expect(scales, `${path} で見える図の数`).toHaveLength(await page.locator(".diagram").count());
    expect(Math.min(1, ...scales), `${path} の図の縮み`).toBeGreaterThan(0.7);
    await inspect(page);
  });
});

test("an address outside the contents returns 404", async ({ page }) => {
  expect((await page.goto("/docs/missing"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "ページが見つかりません" })).toBeVisible();
});

test("a stage shows where you are, and its last page leads to the next stage", async ({ page }) => {
  await page.goto("/docs/screen/css");
  await expect(page.getByText("14ページ中の3ページ目")).toBeVisible();
  await expect(page.getByText("ここから段階2")).toBeHidden();
  await page.goto("/docs/screen/practice");
  await page.getByRole("link", { name: "段階3「裏側を作る」へ進む" }).click();
  await expect(page).toHaveURL(/\/docs\/server$/);
  await expect(page.getByText("ここから段階3「裏側を作る」です。")).toBeVisible();
});

test("the story of a technology opens in place, and leads to its neighbours in history", async ({
  page,
}) => {
  await page.goto("/docs/screen/git");
  await expect(page.getByText("BitKeeper").first()).toBeHidden();
  await page.getByText("どうして生まれた？").click();
  await expect(page.getByText("BitKeeper").first()).toBeVisible();
  await inspect(page);
  await page.getByRole("link", { name: "技術の歴史で、前後の時代を見る" }).click();
  await expect(page).toHaveURL(/\/docs\/history#git$/);
  const story = page.getByRole("listitem").filter({ hasText: "BitKeeper" });
  await expect(story).toBeInViewport();
  await story.locator("summary").click();
  await expect(
    story.getByRole("link", { name: "教材のページ「Gitで記録して、戻す」" }),
  ).toHaveAttribute("href", "/docs/screen/git");
});

test("an unfamiliar word explains itself where it appears", async ({ page }) => {
  await page.goto("/docs/playground");
  const explanation = page.getByRole("dialog", { name: "AI" });
  const word = page.getByRole("button", { name: "AI", exact: true }).first();
  // React が部品を受け持つ前にフォーカスすると、その合図は届かずに消える
  await expect
    .poll(() => word.evaluate((node) => Object.keys(node).some((key) => key.startsWith("__react"))))
    .toBe(true);
  await word.focus();
  await expect(explanation).toContainText("コンピューターにさせる技術");
  await inspect(page);
  await page.keyboard.press("Escape");
  await expect(explanation).toBeHidden();
  await word.hover();
  await explanation.getByRole("link", { name: "詳しく見る" }).click();
  await expect(page).toHaveURL(/\/docs\/glossary#ai$/);
});

test("search finds a page by a word in its text", async ({ page }) => {
  await page.goto("/docs");
  await page.getByRole("button", { name: "検索を開く" }).first().press("Enter");
  await page.getByRole("dialog").getByRole("combobox").fill("まっさら");
  await page
    .getByRole("option", { name: /コードを書く広場/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/docs\/playground/);
});

test("start: the first request to the AI leaves a finished one on top, and asking again fixes it", async ({
  page,
}) => {
  await page.goto("/docs/start");
  const practice = page.getByRole("region", { name: "困りごと受付を使ってみる" });
  const rows = practice.getByRole("list").last().getByRole("listitem");
  await page.getByLabel("困っていること").fill("マウスが動かない");
  await press(page, "出す", /^プリンターから紙が出ない/, /^プリンターから紙が出ない/);
  await press(page, "月曜日の朝に進む", "「急ぎの依頼を上に出して」と頼む");
  await expect(rows.first()).toContainText("予約の電話がつながらない");
  await press(page, "「完了した依頼は消して」を足して頼む");
  await expect(rows).toHaveCount(9);
  await press(page, "「完了した依頼は下に出して」を足して頼む");
  await expect(rows.nth(0)).toContainText("お客さんに送る書類が開けない");
  await expect(rows.nth(1)).toContainText("レジの画面が動かない");
  await expect(rows).toHaveCount(12);
});

test("each folder handed out matches the app built from the text", async ({ page, request }) => {
  await page.goto("/docs/screen/react");
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Reactで始めるフォルダをダウンロードする" }).click();
  expect((await download).suggestedFilename()).toBe("uketsuke-start.zip");

  const steps = assemble();
  const release = steps.get("release/next") ?? new Map();
  const folders = {
    "uketsuke-start": starter(),
    "uketsuke-screen": steps.get("screen/practice"),
    "uketsuke-server": steps.get("server/practice"),
    "uketsuke-team": steps.get("team/practice"),
    "uketsuke-release": release,
    "uketsuke-broken": breakApp(release),
    "sql-drills": kit("sql"),
    "api-drills": kit("api"),
    "react-drills": kit("react"),
  };
  await Promise.all(
    Object.entries(folders).map(async ([name, files]) => {
      const zip = unzipSync(await (await request.get(`/${name}.zip`)).body());
      const texts = Object.entries(zip).map(([path, bytes]) => [path, strFromU8(bytes)]);
      const wanted = [...(files ?? [])].map(([path, text]) => [`${name}/${path}`, text]);
      expect(Object.fromEntries(texts)).toEqual(Object.fromEntries(wanted));
      expect(wanted.length).toBeGreaterThan(5);
    }),
  );
});

test("drills: a wrong answer shows what came out, and the right one passes every check", async ({
  page,
}) => {
  await page.goto("/docs/drills/conditions");
  const drill = page.getByRole("region", { name: "営業中か" });
  const code = drill.getByRole("textbox", { name: "営業中かのコード" });
  const run = drill.getByRole("button", { name: "動かす" });
  await code.fill("function isOpen(hour) { return hour > 10 && hour < 19; }");
  await run.click();
  await expect(drill.getByText("4つのうち3つが合っています")).toBeVisible();
  await expect(drill.getByText("✗ 10時ちょうどは営業中")).toContainText("ほしい答え：true");
  await inspect(page);
  await code.fill("function isOpen(hour) { return hour >= 10 && hour < 19; }");
  await run.click();
  await expect(drill.getByText("全部合いました")).toBeVisible();
  await code.fill("function isOpen(hour) { return ");
  await run.click();
  await expect(drill.getByText("途中で止まりました")).toBeVisible();
});

test("drills: a page exercise can be touched, and the check leaves it as it was", async ({
  page,
}) => {
  await page.goto("/docs/drills/dom");
  const drill = page.getByRole("region", { name: "今いる人数" });
  await expect(drill.getByText("使うHTML（書き換えません）")).toBeVisible();
  await drill.getByRole("button", { name: "動かす" }).click();
  await expect(drill.getByText("4つのうち", { exact: false })).toBeVisible();
  const screen = drill.frameLocator("iframe[title='今いる人数']");
  await expect(screen.locator("#count")).toHaveText("0");
  await screen.getByRole("button", { name: "1人来た" }).click();
  await expect(screen.locator("#count")).toHaveText("0");
  await inspect(page);
});
