import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { expect } from "@playwright/test";

import { breakApp, bugs } from "../../../scripts/broken-app.ts";
import { forEachInOrder } from "../../../scripts/in-order.ts";
import { kit, write, type Files } from "../../../scripts/lesson-app.ts";
import { addUser, enter, filesAt, npm, run, serve, submit, test } from "./lesson";

/** 前からあるテストが見つける不具合。ほかは、本文が勧めるテストか、画面で見つける */
const alreadyCaught = new Set([0, 1]);
for (const [index, { path }] of bugs.entries()) {
  // 試験の数は、仕込んだ不具合の数で決まる
  test(`bug ${index + 1} in ${path} is caught by the old tests only when the page says so`, async ({
    build,
  }) => {
    const folder = await build("release/next");
    write(breakApp(filesAt("release/next"), index), folder);
    expect(run(folder, process.execPath, ["node_modules/typescript/bin/tsc"]).status).toBe(0);
    expect(run(folder, npm, ["test"]).status === 0).toBe(!alreadyCaught.has(index));
  });
}

test("the tests the repair page suggests find the hidden bugs, and pass once fixed", async ({
  build,
}) => {
  const folder = await build("release/next");
  const release = filesAt("release/next");
  write(breakApp(release), folder);
  const extra = `
import { inOrder } from "../src/tickets.ts";
test("100文字ちょうどは受け付ける", async () => {
  const { enter } = await start();
  const sato = await enter("sato");
  assert.equal((await sato("/api/tickets", "POST", { title: "あ".repeat(100) })).status, 201);
});
test("残っている依頼が、終わった急ぎより上に来る", () => {
  const base = { title: "", reason: "", author: "", assignee: null } as const;
  const sorted = inOrder([
    { ...base, id: 1, status: "done", urgent: true },
    { ...base, id: 2, status: "open", urgent: false },
  ]);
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
  expect(output).toContain("✖ 100文字ちょうどは受け付ける");
  expect(output).toContain("✖ 残っている依頼が、終わった急ぎより上に来る");
  expect(output).toContain("✖ 期限が切れた合い札では入れない");
  write(new Map(bugs.map(({ path }) => [path, release.get(path) ?? ""])), folder);
  expect(run(folder, npm, ["test"]).status).toBe(0);
});

test("a request that failed keeps its text, except in the broken app", async ({ page, build }) => {
  const right = filesAt("release/next");
  await forEachInOrder(
    [
      { files: right, left: "マウスが動かない" },
      { files: breakApp(right, 4), left: "" },
    ],
    async ({ files, left }) => {
      const folder = await build("release/next");
      write(files, folder);
      expect(run(folder, npm, ["run", "build"]).status).toBe(0);
      addUser(folder, "sato", "member");
      await serve(folder, async (url) => {
        await enter(page, url, "sato");
        await page.route("**/api/tickets", (route) =>
          route.request().method() === "POST" ? route.abort() : route.continue(),
        );
        await submit(page, "マウスが動かない");
        await expect(page.getByRole("alert")).toBeVisible();
        await expect(page.getByLabel("困っていること")).toHaveValue(left);
        await page.unrouteAll();
      });
    },
  );
});

/** 確認をすり抜けてはいけない、よくある間違い */
const wrongSql = {
  "02": "select name, price from products where price <= 1000 and stock > 0 order by price",
  "03": "select id, ordered_on from orders where ordered_on > '2027-01-01' and ordered_on < '2027-02-01' order by ordered_on",
  "07": "select c.name, count(*) as times from customers c left join orders o on o.customer_id = c.id group by c.id, c.name order by c.id",
  "08": "select distinct c.name from customers c left join orders o on o.customer_id = c.id where o.status is null or o.status = 'canceled'",
  "10": "select p.name, sum(l.count) as sold from products p join order_lines l on l.product_id = p.id group by p.id, p.name having sum(l.count) > 3 order by sold desc, p.id",
  "11": "update products set stock = stock - l.count from order_lines l where l.product_id = products.id and l.order_id = 106 and stock >= l.count",
  "12": "update orders set status = 'canceled' where exists (select 1 from order_lines l join products p on p.id = l.product_id where l.order_id = orders.id and p.stock = 0)",
};

test("the SQL checker refuses common mistakes", async ({ build }) => {
  const folder = await build("release/next");
  const files = kit("sql");
  const answers = [...files]
    .filter(([path]) => path.startsWith("answers/"))
    .map(([path, sql]) => [path.replace("answers/", "questions/"), sql] as const);
  write(files, folder);
  write(new Map(answers), folder);
  write(
    new Map(Object.entries(wrongSql).map(([name, sql]) => [`questions/${name}.sql`, sql])),
    folder,
  );
  const { output } = run(folder, process.execPath, ["check.ts"]);
  for (const name of Object.keys(wrongSql)) expect(output).toContain(`✗ ${name}.sql`);
  expect(output).toContain(`12問のうち${12 - Object.keys(wrongSql).length}問が合っています`);
  // 在庫と一緒に、頼まれていない値段まで変えた答えも断る
  const both = `${files.get("answers/11.sql")}\nupdate products set price = 0 where id = 1;`;
  write(new Map([["questions/11.sql", both]]), folder);
  expect(run(folder, process.execPath, ["check.ts", "11"]).output).toContain("0問が合っています");
  const returning = `${files.get("answers/11.sql")?.trim().replace(/;$/, "")} returning products.id;`;
  write(new Map([["questions/11.sql", returning]]), folder);
  expect(run(folder, process.execPath, ["check.ts", "11"]).output).toContain("1問が合っています");
  // 変える前に select で確かめたら、その結果が見える
  write(new Map([["questions/11.sql", "select '確かめた行' as found;"]]), folder);
  expect(run(folder, process.execPath, ["check.ts", "11"]).output).toContain("確かめた行");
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

const apiAnswer = (files: Files) =>
  (files.get("answers/app.ts") ?? "").replace('"../db.ts"', '"./db.ts"');

/** APIの答えを1か所だけ変えた間違いと、それに気づくはずのテスト */
const wrongApi = [
  {
    test: 1,
    right: "select id, name, borrowed_by is null as available from items\n",
    wrong: "select *, borrowed_by is null as available from items\n",
  },
  { test: 2, right: "(/^[0-9]{1,9}$/.test(text) ? Number(text) : 0)", wrong: "Number(text)" },
  { test: 3, right: "strpos(name, $1) > 0", wrong: "name like '%' || $1 || '%'" },
  { test: 4, right: "due < today", wrong: "due <= today" },
  { test: 4, right: "date.toISOString().startsWith(value)", wrong: "true" },
  {
    test: 5,
    right: "where id = $3 and borrowed_by is null returning name",
    wrong: "where id = $3 returning name",
  },
  { test: 6, right: ' && member.role !== "staff"', wrong: "" },
  { test: 6, right: "if (returned.rows.length === 0)", wrong: "if (false)" },
  { test: 7, right: 'console.error("知らせを送れませんでした", error);', wrong: "throw error;" },
  { test: 8, right: "    console.error(error.stack);\n", wrong: "" },
];

test("the API exercises pass with the answer, and catch common mistakes", async ({ build }) => {
  const files = kit("api");
  const answer = apiAnswer(files);
  const folder = await build(files);
  const blank = run(folder, npm, ["test"]).output;
  expect(blank).toContain("pass 0");
  write(new Map([["app.ts", answer]]), folder);
  expect(run(folder, npm, ["run", "check"]).output).not.toContain("error");
  const right = run(folder, npm, ["test"]);
  expect(right.status, right.output).toBe(0);
  const missed = await Promise.all(
    wrongApi.map(async ({ test: number, right: from, wrong }) => {
      expect(answer.split(from), from).toHaveLength(2);
      const broken = await build(
        new Map([...files, ["app.ts", answer.replace(from, () => wrong)]]),
      );
      const ran = promisify(execFile)(
        process.execPath,
        ["--test", "--test-isolation=none", "--test-force-exit", `tests/${number}.test.ts`],
        {
          cwd: broken,
        },
      );
      return ran.then(
        () => [`${number}: ${from}`],
        () => [],
      );
    }),
  );
  expect(missed.flat()).toEqual([]);
});
