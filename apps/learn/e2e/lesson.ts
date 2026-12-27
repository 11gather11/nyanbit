import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test as base, type Page } from "@playwright/test";

import { assemble, starter, write, type Files } from "../../../scripts/lesson-app.ts";

export const steps = assemble();
export function filesAt(page: string): Files {
  const files = steps.get(page);
  if (!files) throw new Error(`ページがありません: ${page}`);
  return files;
}
export function run(
  folder: string,
  command: string,
  args: string[],
  { input, env }: { input?: string; env?: Record<string, string> } = {},
) {
  const { status, stdout, stderr } = spawnSync(command, args, {
    cwd: folder,
    encoding: "utf8",
    input,
    env: { ...process.env, DATABASE_URL: "", NODE_ENV: "", ...env },
  });
  return { status, output: stdout + stderr };
}
export const npm = process.platform === "win32" ? "npm.cmd" : "npm";

/** 学ぶ人と同じ部品を1回だけ入れ、試験ごとに、ページか配る物から作ったフォルダを渡す */
export const test = base.extend<
  { build: (made: string | Files) => Promise<string> },
  { parts: string }
>({
  parts: [
    async ({ browserName }, provide) => {
      const folder = await mkdtemp(join(tmpdir(), `uketsuke-${browserName}-`));
      write(starter(), folder);
      const { status, output } = run(folder, npm, ["ci", "--no-audit", "--no-fund"]);
      expect(status, output).toBe(0);
      await provide(join(folder, "node_modules"));
      await rm(folder, { recursive: true });
    },
    { scope: "worker" },
  ],
  build: async ({ parts }, provide) => {
    const made: string[] = [];
    await provide(async (asked) => {
      const folder = await mkdtemp(join(tmpdir(), "uketsuke-"));
      made.push(folder);
      write(typeof asked === "string" ? filesAt(asked) : asked, folder);
      await symlink(parts, join(folder, "node_modules"));
      return folder;
    });
    await Promise.all(made.map((folder) => rm(folder, { recursive: true })));
  },
});

export const rows = (page: Page) => page.getByRole("listitem");
export async function submit(page: Page, title: string, reason?: string) {
  await page.getByLabel("困っていること").fill(title);
  if (reason !== undefined) {
    await page.getByLabel("急ぎ", { exact: true }).check();
    await page.getByLabel("急ぐ理由").fill(reason);
  }
  await page.getByRole("button", { name: "出す" }).click();
}

/** フォルダのサーバーを動かし、使い終わったら止める */
export async function serve(folder: string, visit: (url: string) => Promise<void>) {
  const server = spawn(process.execPath, ["server/index.ts"], {
    cwd: folder,
    env: { ...process.env, DATABASE_URL: "", NODE_ENV: "", PORT: "0" },
  });
  const [said] = await once(server.stdout, "data");
  try {
    await visit(/http:\S+/.exec(String(said))?.[0] ?? "");
  } finally {
    server.kill();
    await once(server, "exit");
  }
}
export const addUser = (folder: string, name: string, role: string) =>
  expect(
    run(folder, process.execPath, ["server/add-user.ts", name, role], { input: "renshu\n" }).output,
  ).toContain(`${name} を登録しました`);

export async function enter(page: Page, url: string, name: string, password = "renshu") {
  await page.context().clearCookies();
  await page.goto(url);
  await page.getByLabel("名前").fill(name);
  await page.getByLabel("パスワード").fill(password);
  await page.getByRole("button", { name: "ログイン" }).click();
  await expect(page.getByText(`${name} さん`)).toBeVisible();
}
