import { spawn } from "node:child_process";
import { once } from "node:events";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, expect, it } from "vite-plus/test";

const kit = fileURLToPath(
  new URL("../../../../../docs/curriculum/part-2/nyanbit-memo", import.meta.url),
);
let folder = "";

beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "nyanbit-memo-"));
  await cp(kit, folder, { recursive: true });
});
afterEach(() => rm(folder, { recursive: true }));

async function start(port = "0") {
  const server = spawn(process.execPath, ["server.js"], {
    cwd: folder,
    env: { ...process.env, PORT: port },
  });
  let said = "";
  server.stdout.on("data", (chunk) => (said += String(chunk)));
  server.stderr.on("data", (chunk) => (said += String(chunk)));
  await Promise.race([once(server.stdout, "data"), once(server, "exit")]);
  return { server, said: () => said, url: /http:\S+/.exec(said)?.[0] ?? "" };
}

it("serves a saved change on the next load, and nothing outside the memo", async () => {
  const { server, url } = await start();
  try {
    expect(await (await fetch(url)).text()).toContain("<h1>明日の持ち物</h1>");
    const page = join(folder, "index.html");
    await writeFile(page, (await readFile(page, "utf8")).replace("明日の持ち物", "明日のかばん"));
    expect(await (await fetch(url)).text()).toContain("<h1>明日のかばん</h1>");
    expect((await fetch(`${url}/memo.js`)).headers.get("Content-Type")).toContain("javascript");
    expect((await fetch(`${url}/package.json`)).status).toBe(404);
    expect((await fetch(`${url}/%2e%2e/secret`)).status).toBe(404);
  } finally {
    server.kill();
    await once(server, "exit");
  }
  await expect(fetch(url)).rejects.toThrow();
});

it("explains that an earlier server is still running", async () => {
  const first = await start();
  try {
    const second = await start(new URL(first.url).port);
    if (second.server.exitCode === null) await once(second.server, "exit");
    expect(second.server.exitCode).toBe(1);
    expect(second.said()).toContain("Ctrl + C");
  } finally {
    first.server.kill();
    await once(first.server, "exit");
  }
});
