import { existsSync, globSync } from "node:fs";
import { resolve } from "node:path";

import { expect } from "@playwright/test";
import { strFromU8, unzipSync } from "fflate";

import { breakApp } from "../../../scripts/broken-app.ts";
import { forEachInOrder } from "../../../scripts/in-order.ts";
import { assemble, kit, starter } from "../../../scripts/lesson-app.ts";
import contents from "../content/docs/meta.json" with { type: "json" };
import { inspect, test } from "./accessibility";
import { press } from "./actions";

const folder = (name: string) => resolve(import.meta.dirname, "../content/docs", name);

/** 目次に並ぶ章。"" は、章に入っていないページ */
const chapters = ["", ...contents.pages.filter((name) => existsSync(folder(name)))];
/** 1つの試験が時間の制限に届かないように、ページの多い章は分ける */
const size = 25;
const walks = chapters.flatMap((chapter) => {
  const pages = chapter ? globSync("**/*.mdx", { cwd: folder(chapter) }).length : 1;
  return Array.from({ length: Math.ceil(pages / size) }, (_, part) => ({ chapter, part }));
});

for (const { chapter, part } of walks) {
  test(`every page listed under /docs/${chapter} opens and can be read on a phone (${part + 1})`, async ({
    page,
  }) => {
    await page.goto("/docs");
    await page.getByRole("button", { name: "目次を開く" }).press("Enter");
    const listed = await page
      .getByRole("navigation", { name: "目次" })
      .locator("a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
    const paths = listed.filter((path) => {
      const top = path.split("/")[2] ?? "";
      return chapter ? top === chapter : !chapters.includes(top) || top === "";
    });
    expect(paths.length).toBeGreaterThan(2);
    const walked = paths.slice(part * size, (part + 1) * size);
    expect(walked).not.toEqual([]);
    await forEachInOrder(walked, async (path) => {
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
}

test("an address outside the contents returns 404", async ({ page }) => {
  expect((await page.goto("/docs/missing"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "ページが見つかりません" })).toBeVisible();
});

test("a stage shows where you are, and its last page leads to the next stage", async ({ page }) => {
  await page.goto("/docs/screen/css");
  await expect(page.getByText("21ページ中の3ページ目")).toBeVisible();
  await expect(page.getByText("ここから段階2")).toBeHidden();
  await page.getByRole("button", { name: "目次を開く" }).press("Enter");
  const list = page.getByRole("navigation", { name: "目次" });
  await expect(list.locator("[aria-current=page]")).toHaveText(["CSSで見た目を整える"]);
  await page.goto("/docs/screen/practice");
  await page.getByRole("link", { name: "段階3「裏側を作る」へ進む" }).click();
  await expect(page).toHaveURL(/\/docs\/server$/);
  await expect(page.getByText("ここから段階3「裏側を作る」です。")).toBeVisible();
});

test("a page leads to the story of its technology, which leads back and is found by search", async ({
  page,
}) => {
  await page.goto("/docs/screen/git");
  await page.getByRole("link", { name: "よりみち　Gitは、どうして生まれた？" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Git");
  await expect(
    page.getByRole("article").getByRole("link", { name: "Gitで記録して、戻す" }),
  ).toHaveAttribute("href", "/docs/screen/git");
  await page.getByRole("button", { name: "検索する" }).first().press("Enter");
  await page.getByRole("dialog").getByRole("combobox").fill("BitKeeper");
  await expect(page.getByRole("option", { name: /BitKeeper/ }).first()).toBeVisible();
  await expect(page.getByRole("option", { selected: true })).toHaveCount(1);
  const address = page.url();
  await page.getByRole("button", { name: "検索画面を閉じる" }).press("Enter");
  await expect(page.getByRole("dialog")).toBeHidden();
  expect(page.url()).toBe(address);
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

test("the contents close on the page they lead to, and stay closed on the way back", async ({
  page,
}) => {
  await page.goto("/docs/start/press");
  await page.getByRole("button", { name: "目次を開く" }).press("Enter");
  await page.getByRole("dialog").getByRole("link", { name: "タブを行き来する" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("タブを行き来する");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("押す、動かす");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("search finds a page by a word in its text", async ({ page }) => {
  await page.goto("/docs");
  await page.getByRole("button", { name: "検索する" }).first().press("Enter");
  await page.getByRole("dialog").getByRole("combobox").fill("まっさら");
  await page
    .getByRole("option", { name: /コードを書く広場/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/docs\/playground/);
});

test("search says it is looking until the answer comes, and keeps the last results meanwhile", async ({
  page,
}) => {
  const answers = new Map<string, () => void>();
  await page.route("**/api/search?*", async (route) => {
    const word = new URL(route.request().url()).searchParams.get("query") ?? "";
    await new Promise<void>((release) => answers.set(word, release));
    await route.continue();
  });
  const answer = async (word: string) => {
    await expect.poll(() => answers.has(word)).toBe(true);
    answers.get(word)?.();
  };
  await page.goto("/docs");
  await page.getByRole("button", { name: "検索する" }).first().press("Enter");
  const dialog = page.getByRole("dialog");
  const status = dialog.getByRole("status");
  const box = dialog.getByRole("combobox");

  await box.fill("qqzzxx");
  await expect(status).toHaveText("探しています。");
  await inspect(page);
  await answer("qqzzxx");
  await expect(status).toContainText("見つかりませんでした");

  await box.fill("BitKeeper");
  await expect(status).toHaveText("探しています。");
  await answer("BitKeeper");
  const results = page.getByRole("option", { name: /BitKeeper/ });
  await expect(results.first()).toBeVisible();
  await expect(status).toBeEmpty();

  await box.fill("まっさら");
  await expect.poll(() => answers.has("まっさら")).toBe(true);
  await expect(results.first()).toBeVisible();
  await expect(status).toBeEmpty();
  await answer("まっさら");
  await expect(page.getByRole("option", { name: /コードを書く広場/ }).first()).toBeVisible();
});

test("start: the first request to the AI leaves a finished one on top, and asking again fixes it", async ({
  page,
}) => {
  await page.goto("/docs/start/use");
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
