import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { cp, mkdtemp, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { expect, test as base, type Page } from "@playwright/test";

import { breakApp, bugs } from "../../../scripts/broken-app.ts";
import { forEachInOrder } from "../../../scripts/in-order.ts";
import { assemble, kit, starter, write, type Files } from "../../../scripts/lesson-app.ts";

const steps = assemble();
function filesAt(page: string): Files {
  const files = steps.get(page);
  if (!files) throw new Error(`ページがありません: ${page}`);
  return files;
}
function run(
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
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

/** 学ぶ人と同じ部品を1回だけ入れ、試験ごとに、本文から組み立てたフォルダを渡す */
const test = base.extend<{ build: (page: string) => Promise<string> }, { parts: string }>({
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
    await provide(async (page) => {
      const folder = await mkdtemp(join(tmpdir(), "uketsuke-"));
      made.push(folder);
      write(filesAt(page), folder);
      await symlink(parts, join(folder, "node_modules"));
      return folder;
    });
    await Promise.all(made.map((folder) => rm(folder, { recursive: true })));
  },
});

const rows = (page: Page) => page.getByRole("listitem");
async function submit(page: Page, title: string, reason?: string) {
  await page.getByLabel("困っていること").fill(title);
  if (reason !== undefined) {
    await page.getByLabel("急ぎ", { exact: true }).check();
    await page.getByLabel("急ぐ理由").fill(reason);
  }
  await page.getByRole("button", { name: "出す" }).click();
}

test("the page made without tools adds, orders and finishes requests", async ({ page, build }) => {
  const folder = await build("screen/status");
  await page.goto(pathToFileURL(join(folder, "index.html")).href);
  await expect(rows(page)).toHaveText([/^レジ.*受付$/, /^プリンター.*受付$/, /^予約.*完了$/]);
  await page.getByLabel("困っていること").fill("マウスが動かない");
  await page.getByLabel("急ぎ").check();
  await page.getByRole("button", { name: "出す" }).click();
  await expect(rows(page)).toHaveText([/^レジ/, /^マウス/, /^プリンター/, /^予約/]);
  const register = rows(page).filter({ hasText: "レジ" }).getByRole("button");
  await register.click();
  await register.click();
  await expect(rows(page)).toHaveText([/^マウス/, /^プリンター/, /^予約/, /^レジ.*完了$/]);
});

test("the code of every page passes the type check", async ({ build }) => {
  let before: Files | undefined;
  const changed = [...steps.keys()].slice([...steps.keys()].indexOf("screen/react"));
  await forEachInOrder(changed, async (name) => {
    const files = filesAt(name);
    const same = JSON.stringify([...files]) === JSON.stringify([...(before ?? [])]);
    before = files;
    if (same) return;
    const { status, output } = run(await build(name), process.execPath, [
      "node_modules/typescript/bin/tsc",
    ]);
    expect(status, `${name}\n${output}`).toBe(0);
  });
});

test("the tests in the text pass, and fail when the rule they guard is broken", async ({
  build,
}) => {
  const folder = await build("release/next");
  const passed = run(folder, npm, ["test"]);
  expect(passed.status, passed.output).toBe(0);
  // 本物の接続先が設定に残っていても、テストはそこへつながない
  const elsewhere = { DATABASE_URL: "postgresql://nobody@127.0.0.1:1/none" };
  expect(run(folder, npm, ["test"], { env: elsewhere }).status).toBe(0);
  const app = filesAt("release/next").get("server/app.ts") ?? "";
  write(new Map([["server/app.ts", app.replace("$1 = 'staff'", "$1 = $1")]]), folder);
  const failed = run(folder, npm, ["test"]);
  expect(failed.output).toContain("✖ 頼む人には、自分の依頼だけを見せる");
  expect(failed.output).toContain("✔ 状態を変えられるのは、対応する人だけ");
});

/** フォルダのサーバーを動かし、使い終わったら止める */
async function serve(folder: string, visit: (url: string) => Promise<void>) {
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
const addUser = (folder: string, name: string, role: string) =>
  expect(
    run(folder, process.execPath, ["server/add-user.ts", name, role], { input: "renshu\n" }).output,
  ).toContain(`${name} を登録しました`);

async function enter(page: Page, url: string, name: string) {
  await page.context().clearCookies();
  await page.goto(url);
  await page.getByLabel("名前").fill(name);
  await page.getByLabel("パスワード").fill("renshu");
  await page.getByRole("button", { name: "ログイン" }).click();
  await expect(page.getByText(`${name} さん`)).toBeVisible();
}

test("requests made before a change of the table survive it, and each person sees their own", async ({
  page,
  build,
}) => {
  const before = await build("release/bundle");
  const old = filesAt("server/practice");
  // 段階3のサーバーを、段階5と同じまとめ方で動かす
  write(new Map([...old].filter(([path]) => /^(server\/(app|db|auth)|src\/)/.test(path))), before);
  expect(run(before, npm, ["run", "build"]).status).toBe(0);
  addUser(before, "sato", "member");
  addUser(before, "suzuki", "member");
  addUser(before, "tanaka", "staff");
  await serve(before, async (url) => {
    await enter(page, url, "sato");
    await submit(page, "名刺を追加で頼みたい");
    await expect(rows(page)).toHaveText([/^名刺を追加で頼みたい/]);
  });

  const after = await build("release/next");
  expect(run(after, npm, ["run", "build"]).status).toBe(0);
  await cp(join(before, "data"), join(after, "data"), { recursive: true });
  await serve(after, async (url) => {
    await enter(page, url, "sato");
    await expect(rows(page)).toHaveText([/^名刺を追加で頼みたい/]);
    await submit(page, "レジの画面が動かない", "お客さんが会計できない");
    await expect(rows(page)).toHaveText([/^レジ.*理由：お客さんが会計できない/, /^名刺/]);
    await enter(page, url, "suzuki");
    await expect(page.getByText("依頼はありません")).toBeVisible();
    await enter(page, url, "tanaka");
    await rows(page).filter({ hasText: "レジ" }).getByRole("button", { name: "受付" }).click();
    await expect(rows(page).first()).toHaveText(/レジ.*（sato）.*担当：tanaka.*対応中/);
    await enter(page, url, "sato");
    await expect(rows(page).first()).toHaveText(/レジ.*担当：tanaka.*対応中/);
    await expect(rows(page).getByRole("button")).toHaveCount(0);
  });
});

test("commands for production stop when the database is not set", async ({ build }) => {
  const folder = await build("release/next");
  const env = { NODE_ENV: "production" };
  await forEachInOrder(
    [["add-user.ts", "tanaka", "staff"], ["backup.ts"]],
    async ([file, ...args]) => {
      const { status, output } = run(folder, process.execPath, [`server/${file}`, ...args], {
        input: "renshu\n",
        env,
      });
      expect(status, output).not.toBe(0);
      expect(output).toContain("DATABASE_URL がありません");
    },
  );
});

test("an expired login leads back to the login page, and a request that arrived is not sent twice", async ({
  page,
  build,
}) => {
  const folder = await build("release/next");
  expect(run(folder, npm, ["run", "build"]).status).toBe(0);
  addUser(folder, "sato", "member");
  await serve(folder, async (url) => {
    await enter(page, url, "sato");
    // 依頼は届いたのに、一覧を取り直すところだけ失敗する
    await page.route("**/api/me", (route) => route.abort());
    await submit(page, "名刺を追加で頼みたい");
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page.getByLabel("困っていること")).toHaveValue("");
    await page.unroute("**/api/me");
    await page.reload();
    await expect(rows(page)).toHaveCount(1);
    await page.context().clearCookies();
    await submit(page, "マウスが動かない");
    await expect(page.getByRole("button", { name: "ログイン" })).toBeVisible();
    await expect(rows(page)).toHaveCount(0);
  });
});

test("the broken app fails only the tests the page names, and each bug can be seen", async ({
  build,
}) => {
  const folder = await build("release/next");
  const release = filesAt("release/next");
  write(breakApp(release), folder);
  expect(run(folder, process.execPath, ["node_modules/typescript/bin/tsc"]).status).toBe(0);
  // メモ3、4、6 が起きることを、本文が勧めるとおりのテストで確かめる
  const extra = `
import { inOrder } from "../src/tickets.ts";
test("100文字ちょうどは受け付ける", async () => {
  const { enter } = await start();
  const sato = await enter("sato");
  assert.equal((await sato("/api/tickets", "POST", { title: "あ".repeat(100) })).status, 201);
});
test("残っている急ぎが、終わった急ぎより上に来る", () => {
  const base = { title: "", reason: "", author: "", assignee: null, urgent: true } as const;
  const sorted = inOrder([{ ...base, id: 1, status: "done" }, { ...base, id: 2, status: "open", urgent: false }]);
  assert.deepEqual(sorted.map(({ id }) => id), [2, 1]);
});
test("期限が切れた合い札では入れない", async () => {
  const db = await openEmptyDb();
  await db.query("insert into users (name, password_hash, role) values ('sato', '', 'member')");
  await db.query("insert into sessions values ('old', 1, now() - interval '1 day')");
  assert.equal(await userOf(db, "old"), null);
});
`;
  const tests = (release.get("server/app.test.ts") ?? "").replace(
    'import { hashPassword } from "./auth.ts";',
    'import { hashPassword, userOf } from "./auth.ts";',
  );
  write(new Map([["server/app.test.ts", tests + extra]]), folder);
  const { output } = run(folder, npm, ["test"]);
  for (const name of [
    "対応中にした人の名前が、出した人に見える",
    "100文字ちょうどは受け付ける",
    "残っている急ぎが、終わった急ぎより上に来る",
    "期限が切れた合い札では入れない",
  ]) {
    expect(output).toContain(`✖ ${name}`);
  }
  write(new Map(bugs.map(({ path }) => [path, release.get(path) ?? ""])), folder);
  expect(run(folder, npm, ["test"]).status).toBe(0);
});

test("every answer in the SQL exercises is right, and the empty questions are not", async ({
  build,
}) => {
  const folder = await build("release/next");
  const files = kit("sql");
  write(files, folder);
  const blank = run(folder, process.execPath, ["check.ts"]);
  expect(blank.output).toContain("12問のうち0問が合っています");
  const answers = [...files].filter(([path]) => path.startsWith("answers/"));
  write(
    new Map(answers.map(([path, sql]) => [path.replace("answers/", "questions/"), sql])),
    folder,
  );
  expect(run(folder, process.execPath, ["check.ts"]).output).toContain(
    "12問のうち12問が合っています",
  );
});
