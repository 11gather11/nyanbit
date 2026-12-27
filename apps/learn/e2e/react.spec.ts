import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

import { expect } from "@playwright/test";
import * as v from "valibot";

import { kit, write } from "../../../scripts/lesson-app.ts";
import { npm, run, test as base } from "./lesson";

const report = v.object({
  testResults: v.array(v.object({ name: v.string(), status: v.string() })),
});
const files = kit("react");
/** 答えを1か所だけ変えた間違い。番号は問題とテストの番号 */
const mistakes = [
  { number: 1, right: " key={item.id}", wrong: "" },
  { number: 1, right: "item.count <= min", wrong: "item.count < min" },
  { number: 2, right: "        disabled={count === 0}\n", wrong: "" },
  { number: 3, right: '<button disabled={state === "sending"}>', wrong: "<button>" },
  { number: 3, right: "if (added) setTitle", wrong: "setTitle" },
  {
    number: 4,
    right: "const shown = names.filter((name) => name.includes(word));",
    wrong:
      "const [all] = useState(names);\n  const shown = all.filter((name) => name.includes(word));",
  },
  { number: 5, right: "key={task.id}", wrong: "key={tasks.indexOf(task)}" },
  { number: 6, right: "key={id} ", wrong: "" },
  { number: 6, right: "if (current) setFailed(true);", wrong: "" },
];

const test = base.extend<object, { installed: string }>({
  installed: [
    async ({ browserName }, provide) => {
      const folder = await mkdtemp(join(tmpdir(), `react-drills-${browserName}-`));
      write(files, folder);
      const { status, output } = run(folder, npm, ["ci", "--no-audit", "--no-fund"]);
      expect(status, output).toBe(0);
      await provide(folder);
      await rm(folder, { recursive: true });
    },
    { scope: "worker" },
  ],
});
const answers = new Map(
  [...files]
    .filter(([path]) => path.startsWith("answers/"))
    .map(([path, code]) => [path.replace("answers/", "src/questions/"), code]),
);

test("the React exercises pass with the answers, and catch common mistakes", async ({
  installed,
}) => {
  const vitest = async (changed: Map<string, string>, filter: string[] = []) => {
    const folder = await mkdtemp(join(tmpdir(), "react-answer-"));
    write(new Map([...files, ...changed]), folder);
    await symlink(join(installed, "node_modules"), join(folder, "node_modules"));
    // 間違いなら失敗して終わる。結果はファイルに書かれる
    const passed = await promisify(execFile)(
      process.execPath,
      ["node_modules/vitest/vitest.mjs", "run", "--reporter=json", ...filter],
      { cwd: folder },
    ).then(
      () => true,
      () => false,
    );
    const written = await readFile(join(folder, ".vitest/json/output.json"), "utf8");
    const { testResults } = v.parse(report, JSON.parse(written));
    const failed = testResults
      .filter(({ status }) => status === "failed")
      .map(({ name }) => Number(/(\d)\.test\.tsx$/.exec(name)?.[1]));
    if (changed.size === answers.size) expect(run(folder, npm, ["run", "check"]).status).toBe(0);
    await rm(folder, { recursive: true });
    return { passed, ran: testResults.length, failed: failed.toSorted((a, b) => a - b) };
  };
  const [blank, right, ...wrong] = await Promise.all([
    vitest(new Map()),
    vitest(answers),
    ...mistakes.map(({ number, right: from, wrong: to }) => {
      const path = `src/questions/${number}.tsx`;
      const code = answers.get(path) ?? "";
      expect(code.split(from), from).toHaveLength(2);
      return vitest(new Map([[path, code.replace(from, () => to)]]), [`tests/${number}`]);
    }),
  ]);
  const all = [1, 2, 3, 4, 5, 6];
  expect(blank).toEqual({ passed: false, ran: 6, failed: all });
  expect(right).toEqual({ passed: true, ran: 6, failed: [] });
  mistakes.forEach(({ number, right: from }, index) => {
    expect(wrong[index], from).toEqual({ passed: false, ran: 1, failed: [number] });
  });
});
