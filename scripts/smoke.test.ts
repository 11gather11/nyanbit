import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { checkSite } from "./smoke.ts";

const base = "https://example.test";
const revision = "abc123";
const client = await mkdtemp(join(tmpdir(), "nyanbit-"));
process.on("exit", () => rmSync(client, { force: true, recursive: true }));
const assets = [
  "assets/app.js",
  "assets/lesson.js",
  "assets/style.css",
  "part-1.zip",
  "part-2.zip",
  "chapter-7.zip",
  "part-3.zip",
  "cat.svg",
];
const pages = new Map([
  ["/", 'Nyanbit<script src="/assets/app.js"></script>'],
  ["/course", "学習内容 · Nyanbit"],
  ["/learn/tomorrow/memo", "AIの案を試す"],
  ["/learn/files", "PCでファイルを扱う"],
  ["/learn/request", "使う人に聞いて直す"],
  ["/learn/run", "PCでアプリを動かす"],
  ["/learn/unknown", "ページが見つかりません"],
]);
await mkdir(join(client, "assets"));
await Promise.all(assets.map((file) => writeFile(join(client, file), file)));

const read = async ({ pathname }: URL) => {
  if (pathname === "/api/ask")
    return Response.json(
      { available: false },
      { headers: { "Cache-Control": "no-store", "X-Nyanbit-Revision": revision } },
    );
  if (assets.includes(pathname.slice(1))) return new Response(pathname.slice(1));
  return new Response(pages.get(pathname), {
    status: pathname === "/learn/unknown" ? 404 : 200,
    headers: {
      "X-Nyanbit-Revision": revision,
      "Content-Security-Policy": "script-src 'self' 'nonce-test'",
    },
  });
};

await test("an exhausted AI budget does not break the sample route", async () => {
  assert.deepEqual(await checkSite(base, client, revision, read), { files: 8, available: false });
});

await test("rejects incorrect content", async (t) => {
  const paths = ["/learn/files", "/learn/unknown", "/api/ask", "/assets/lesson.js", "/part-1.zip"];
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
      if (url.pathname === "/learn/files") return new Response("old version");
      if (url.pathname === "/assets/lesson.js") return new Response("missing", { status: 404 });
      if (url.pathname === "/api/ask") throw new Error("connection closed");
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
  assert.deepEqual(result, { files: 8, available: false });
  assert.equal(pauses, 3);
  assert.equal(seen.get("/"), 1);
  assert.equal(seen.get("/learn/files"), 2);
  assert.equal(seen.get("/assets/lesson.js"), 2);
  assert.equal(seen.get("/api/ask"), 2);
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
        if (url.pathname === "/learn/files" && pauses === 0) return new Response("old");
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
