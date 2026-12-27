import { spawnSync } from "node:child_process";
import { appendFile, cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, expect, test } from "vite-plus/test";

const kit = fileURLToPath(
  new URL("../../../../docs/curriculum/part-2/nyanbit-bug", import.meta.url),
);
const lesson = new URL("../../content/docs/chapter-7/test.mdx", import.meta.url);
let folder = "";

beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "nyanbit-bug-"));
  await cp(kit, folder, { recursive: true });
});
afterEach(() => rm(folder, { recursive: true }));

const runTests = () => spawnSync(process.execPath, ["--test"], { cwd: folder }).status;

test("第7章で足すテストは、直す前に失敗し、直した後に通る", async () => {
  expect(runTests()).toBe(0);
  const added = (await readFile(lesson, "utf8"))
    .split('```js title="test.js"\n')[2]
    ?.split("```")[0];
  await appendFile(join(folder, "test.js"), `\n${added}`);
  expect(runTests()).toBe(1);

  const file = join(folder, "toggle.js");
  const code = await readFile(file, "utf8");
  await writeFile(file, code.replace("item.marked = true", "item.marked = !item.marked"));
  expect(runTests()).toBe(0);
});
