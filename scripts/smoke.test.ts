import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { checkSite } from "./smoke.ts";

const base = "https://example.test";
const revision = "abc123";
const client = await mkdtemp(join(tmpdir(), "tsukurimichi-"));
process.on("exit", () => rmSync(client, { force: true, recursive: true }));
const assets = ["assets/app.js", "assets/lesson.js", "assets/style.css", "app.zip", "logo.svg"];
const pages = new Map([
  ["/", 'つくりみち<script src="/assets/app.js"></script>'],
  ["/docs", "はじめに"],
  ["/docs/start", "MacBookでこのページを開く"],
  ["/docs/playground", "コードを書く広場"],
  ["/missing", "ページが見つかりません"],
]);
await mkdir(join(client, "assets"));
await Promise.all(assets.map((file) => writeFile(join(client, file), file)));

const read = async ({ pathname }: URL) => {
  if (assets.includes(pathname.slice(1))) return new Response(pathname.slice(1));
  return new Response(pages.get(pathname), {
    status: pathname === "/missing" ? 404 : 200,
    headers: {
      "X-Tsukurimichi-Revision": revision,
      "Content-Security-Policy": "script-src 'self' 'nonce-test'",
    },
  });
};

await test("accepts a complete deployment", async () => {
  assert.deepEqual(await checkSite(base, client, revision, read), { files: 5 });
});

await test("rejects incorrect content", async (t) => {
  const paths = ["/docs/playground", "/missing", "/assets/lesson.js", "/app.zip", "/logo.svg"];
  await Promise.all(
    paths.map((path) =>
      t.test("on " + path, () =>
        assert.rejects(
          checkSite(base, client, revision, async (url) =>
            url.pathname === path ? new Response("wrong") : read(url),
          ),
        ),
      ),
    ),
  );
});

await test("each URL can finish rolling out after the home page, without repeating successful requests", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: 0 });
  const seen = new Map<string, number>();
  let pauses = 0;
  const rolling = async (url: URL) => {
    const n = (seen.get(url.pathname) ?? 0) + 1;
    seen.set(url.pathname, n);
    if (n === 1) {
      if (url.pathname === "/docs/playground") return new Response("old version");
      if (url.pathname === "/assets/lesson.js") return new Response("missing", { status: 404 });
      if (url.pathname === "/logo.svg") throw new Error("connection closed");
    }
    return read(url);
  };
  const result = await checkSite(base, client, revision, rolling, {
    until: 60_000,
    pause: async () => {
      pauses++;
      t.mock.timers.tick(3000);
    },
  });
  assert.deepEqual(result, { files: 5 });
  assert.equal(pauses, 3);
  assert.equal(seen.get("/"), 1);
  assert.equal(seen.get("/docs/playground"), 2);
  assert.equal(seen.get("/assets/lesson.js"), 2);
  assert.equal(seen.get("/logo.svg"), 2);
});

await test("the whole deployment shares one deadline and reports the last failing URL", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: 1000 });
  let pauses = 0;
  await assert.rejects(
    checkSite(
      base,
      client,
      revision,
      async (url) => {
        if (url.pathname === "/docs/playground" && pauses === 0) return new Response("old");
        if (url.pathname === "/assets/lesson.js") return new Response("missing", { status: 404 });
        return read(url);
      },
      {
        until: 7000,
        pause: async () => {
          pauses++;
          t.mock.timers.tick(3000);
        },
      },
    ),
    /assets\/lesson\.js/,
  );
  assert.equal(pauses, 2);
});
