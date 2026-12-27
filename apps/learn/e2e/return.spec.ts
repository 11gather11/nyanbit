import { spawn } from "node:child_process";
import { once } from "node:events";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, type Page } from "@playwright/test";

import { test as base } from "./accessibility";

const kit = fileURLToPath(
  new URL("../../../docs/curriculum/part-3/nyanbit-return", import.meta.url),
);

/** 完成見本に入れ替えた返却メモを、学ぶ人と同じ方法で動かす */
const test = base.extend<{ memo: string }>({
  memo: async ({ browserName }, run) => {
    const folder = await mkdtemp(join(tmpdir(), `nyanbit-return-${browserName}-`));
    await cp(kit, folder, { recursive: true });
    await cp(join(kit, "完成見本/memo.js"), join(folder, "memo.js"));
    const server = spawn(process.execPath, ["server.js"], {
      cwd: folder,
      env: { ...process.env, PORT: "0" },
    });
    const [said] = await once(server.stdout, "data");
    await run(/http:\S+/.exec(String(said))?.[0] ?? "");
    server.kill();
    await once(server, "exit");
    await rm(folder, { recursive: true });
  },
});

async function borrow(page: Page, title: string, due: string) {
  await page.getByLabel("本の題名").fill(title);
  await page.getByLabel("返す日").fill(due);
  await page.getByRole("button", { name: "足す" }).press("Enter");
}
const books = (page: Page, list: "borrowed" | "returned") => page.locator(`#${list} li`);

test("one of two books with the same title is returned, and stays so after a reload", async ({
  page,
  memo,
}) => {
  await page.goto(memo);
  await borrow(page, "料理の本", "2027-01-10");
  await borrow(page, "料理の本", "2027-01-10");
  await books(page, "borrowed").first().getByRole("button", { name: "返した" }).press("Enter");
  await expect(books(page, "borrowed")).toHaveCount(1);
  await page.reload();
  await expect(books(page, "borrowed")).toHaveCount(1);
  await expect(books(page, "returned")).toHaveCount(1);
});

test("a failed save says what will be lost", async ({ page, memo }) => {
  await page.goto(memo);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error("いっぱい");
    };
  });
  await borrow(page, "星の本", "2027-02-05");
  await expect(page.getByRole("status")).toContainText("保存できませんでした");
  await expect(books(page, "borrowed")).toHaveCount(1);
});

test("records that cannot be read are kept, not replaced with an empty list", async ({
  page,
  memo,
}) => {
  await page.goto(memo);
  await page.evaluate(() => localStorage.setItem("nyanbit-return", "[読めない記録"));
  await page.reload();
  await expect(page.getByRole("status")).toHaveText("前の記録を読めませんでした。");
  await borrow(page, "星の本", "2027-02-05");
  await expect(books(page, "borrowed")).toHaveCount(1);
  await expect(page.getByRole("status")).toContainText("保存していません");
  expect(await page.evaluate(() => localStorage.getItem("nyanbit-return"))).toBe("[読めない記録");
});
