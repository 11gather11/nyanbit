import { cp, readFile, rename } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { expect } from "@playwright/test";

import { forEachInOrder } from "../../../scripts/in-order.ts";
import { apply, write, type Files } from "../../../scripts/lesson-app.ts";
import { addUser, enter, filesAt, npm, rows, run, serve, steps, submit, test } from "./lesson";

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

test("the API answers with the numbers the pages promise before any screen uses it", async ({
  build,
}) => {
  /** ページどおりに頼み、返ってきた番号を並べる */
  const answers = async (name: string, setup: string, asks: [string, string, object?][]) => {
    const script = `
      import { createApp } from "./server/app.ts";
      ${setup}
      let cookie = "";
      for (const [path, method, body] of ${JSON.stringify(asks)}) {
        const response = await app.request(path, {
          method, headers: { cookie }, body: body && JSON.stringify(body),
        });
        cookie = response.headers.get("set-cookie")?.split(";")[0] ?? cookie;
        console.log(String(response.status));
      }
      process.exit();`;
    const folder = await build(name);
    write(new Map([["ask.ts", script]]), folder);
    const { status, output } = run(folder, process.execPath, ["ask.ts"]);
    expect(status, output).toBe(0);
    return output.trim().split("\n").map(Number);
  };
  expect(
    await answers("server/api-change", "const app = createApp();", [
      ["/api/tickets", "POST", { title: "名刺を頼みたい" }],
      ["/api/tickets", "POST", { title: "" }],
      ["/api/tickets/1", "PATCH", { status: "working" }],
      ["/api/tickets/1", "PATCH", { status: "owari" }],
      ["/api/tickets/99", "PATCH", { status: "done" }],
    ]),
  ).toEqual([201, 400, 200, 400, 404]);
  const setup = `
    import { hashPassword } from "./server/auth.ts";
    import { openEmptyDb } from "./server/db.ts";
    const db = await openEmptyDb();
    await db.query("insert into users (name, password_hash, role) values ($1, $2, $3)",
      ["sato", hashPassword("renshu"), "member"]);
    const app = createApp(db);`;
  expect(
    await answers("server/login-gate", setup, [
      ["/api/tickets", "GET"],
      ["/api/login", "POST", { name: "sato", password: "chigau" }],
      ["/api/login", "POST", { name: "sato", password: "renshu" }],
      ["/api/tickets", "GET"],
    ]),
  ).toEqual([401, 401, 200, 200]);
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

for (const [name, pass, fail] of [
  ["team/test", 1, 0],
  ["team/test-login", 2, 0],
  ["team/test-rule", 4, 0],
  ["team/build", 4, 2],
  ["team/build-api", 6, 0],
  ["team/build-screen", 6, 0],
  ["team/practice", 7, 0],
  ["release/logs", 7, 0],
  ["release/investigate", 8, 0],
] as const) {
  test(`${name} ends with the number of passing and failing tests it promises`, async ({
    build,
  }) => {
    const { output } = run(await build(name), npm, ["test"]);
    expect(output.match(/(pass|fail) \d+/g)).toEqual([`pass ${pass}`, `fail ${fail}`]);
  });
}

test("reading a backup writes nothing until the last step commits it", async ({ build }) => {
  const folder = await build("release/restore");
  addUser(folder, "sato", "member");
  const file = /backup-\S+\.json/.exec(run(folder, npm, ["run", "backup"]).output)?.[0] ?? "";
  const restore = () =>
    run(folder, process.execPath, ["server/restore.ts", file], { input: "kari\n" }).output;
  expect(restore()).toContain("空のデータベースにだけ戻せます");
  await rename(join(folder, "data"), join(folder, "data-old"));
  expect(restore()).toContain("1 人と、0 件の依頼が入っています");
  // 人だけを入れる所まで進め、本文のとおりに2回動かす
  const text = await readFile(
    new URL("../content/docs/release/restore-try.mdx", import.meta.url),
    "utf8",
  );
  const [people = "", ...rest] = text.split("\n## 依頼を戻して");
  expect(rest).toHaveLength(1);
  write(apply(filesAt("release/restore"), people, "release/restore-try"), folder);
  expect(restore()).toContain("1 人を入れてみました");
  expect(restore()).toContain("1 人を入れてみました");
});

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

test("a backup can be restored into an empty database, with people and requests still matched", async ({
  page,
  build,
}) => {
  const folder = await build("release/next");
  expect(run(folder, npm, ["run", "build"]).status).toBe(0);
  addUser(folder, "suzuki", "member");
  addUser(folder, "sato", "member");
  addUser(folder, "tanaka", "staff");
  await serve(folder, async (url) => {
    await enter(page, url, "sato");
    await submit(page, "レジの画面が動かない", "お客さんが会計できない");
    await enter(page, url, "tanaka");
    await rows(page).getByRole("button", { name: "受付" }).click();
    await expect(rows(page)).toHaveText([/担当：tanaka/]);
  });
  const file = /backup-\S+\.json/.exec(run(folder, npm, ["run", "backup"]).output)?.[0] ?? "";
  // 1人ずつ登録すると、番号は飛ぶ。連番なら、番号を付け替え忘れても気づけない
  const saved = JSON.parse(await readFile(join(folder, file), "utf8"));
  expect(saved.users.map(({ id }: { id: number }) => id)).not.toEqual([1, 2, 3]);
  const restore = (input = "kari\n", env = {}) =>
    run(folder, process.execPath, ["server/restore.ts", file], { input, env }).output;
  expect(restore()).toContain("空のデータベースにだけ戻せます");
  await rename(join(folder, "data"), join(folder, "data-old"));
  expect(restore("kari\n", { DATABASE_URL: "postgresql://nobody@127.0.0.1:1/none" })).toContain(
    "手元のデータベースにだけ戻せます",
  );
  expect(restore("\n")).toContain("仮のパスワードを入れてください");
  // 途中で失敗したら、何も残らず、もう一度やり直せる
  const broken = { ...saved, tickets: [...saved.tickets, { ...saved.tickets[0], status: "?" }] };
  write(new Map([["broken.json", JSON.stringify(broken)]]), folder);
  const failed = run(folder, process.execPath, ["server/restore.ts", "broken.json"], {
    input: "kari\n",
  });
  expect(failed.status).not.toBe(0);
  expect(restore()).toContain("3 人と、1 件の依頼を戻しました");
  await serve(folder, async (url) => {
    await enter(page, url, "sato", "kari");
    await expect(rows(page)).toHaveText([/^レジ.*お客さんが会計できない.*担当：tanaka.*対応中/]);
    await enter(page, url, "suzuki", "kari");
    await expect(page.getByText("依頼はありません")).toBeVisible();
  });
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
