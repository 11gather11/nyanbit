import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import { setTimeout } from "node:timers/promises";

import { forEachInOrder } from "./in-order.ts";

type Read = (url: URL) => Promise<Response>;

export async function checkSite(
  base: string,
  client: string,
  revision: string,
  read: Read = (url) =>
    fetch(url, { redirect: "manual", signal: AbortSignal.timeout(12_000), cache: "no-store" }),
  rollout?: { until: number; pause: () => Promise<void> },
) {
  async function verify<T>(path: string, check: (response: Response) => Promise<T>) {
    for (;;) {
      let response: Response | undefined;
      try {
        response = await read(new URL(path, base));
        return await check(response);
      } catch (cause) {
        if (response && !response.bodyUsed) await response.body?.cancel();
        if (!rollout || Date.now() >= rollout.until)
          throw new Error("Deployment check failed for " + path, { cause });
        console.warn(
          "Waiting for deployment of " + path,
          cause instanceof Error ? cause.message : cause,
        );
        await rollout.pause();
      }
    }
  }

  const html = await verify("/", async (home) => {
    assert.equal(home.headers.get("X-Nyanbit-Revision"), revision);
    assert.equal(home.status, 200);
    const text = await home.text();
    assert.match(text, /Nyanbit/);
    assert.match(text, /\/assets\/[^"\s]+\.js/);
    return text;
  });
  const pages = [
    ["/course", "学習内容 · Nyanbit"],
    ["/learn/tomorrow/memo", "AIの案を試す"],
    ["/learn/files", "PCでファイルを扱う"],
    ["/learn/request", "使う人に聞いて直す"],
    ["/learn/run", "PCでアプリを動かす"],
    ["/learn/unknown", "ページが見つかりません"],
  ] as const;
  await forEachInOrder(pages, async ([path, title]) => {
    await verify(path, async (page) => {
      assert.equal(page.status, path === "/learn/unknown" ? 404 : 200, path);
      assert.equal(page.headers.get("X-Nyanbit-Revision"), revision, path);
      assert.match(
        page.headers.get("Content-Security-Policy") ?? "",
        /script-src 'self' 'nonce-[^']+'/,
      );
      assert.ok((await page.text()).includes(title), path);
    });
  });
  const files = ["cat.svg", "part-1.zip", "part-2.zip", "chapter-7.zip", "part-3.zip"];
  for (const path of await readdir(join(client, "assets"), {
    recursive: true,
    withFileTypes: true,
  })) {
    if (path.isFile() && /\.(js|css)$/.test(path.name)) {
      files.push(relative(client, join(path.parentPath, path.name)));
    }
  }
  assert.ok(
    files.some((path) => path.endsWith(".js") && html.includes("/" + path)),
    "No matching client script",
  );
  await forEachInOrder(files, async (file) => {
    const bytes = await readFile(join(client, file));
    await verify("/" + file, async (response) => {
      assert.equal(response.status, 200, file);
      assert.ok(
        bytes.equals(Buffer.from(await response.arrayBuffer())),
        file + " differs from CI build",
      );
    });
  });
  return verify("/api/ask", async (availability) => {
    assert.equal(availability.status, 200);
    assert.equal(availability.headers.get("X-Nyanbit-Revision"), revision);
    assert.equal(availability.headers.get("cache-control"), "no-store");
    const body = await availability.json();
    assert.ok(
      typeof body === "object" &&
        body !== null &&
        "available" in body &&
        typeof body.available === "boolean",
      "Unexpected AI availability",
    );
    return { files: files.length, available: body.available };
  });
}

if (import.meta.main) {
  const [, , site, directory, revision] = process.argv;
  assert.ok(site && directory && revision, "Expected SITE_URL CLIENT_DIST COMMIT_SHA");
  const result = await checkSite(site, directory, revision, undefined, {
    until: Date.now() + 60_000,
    pause: () => setTimeout(3000),
  });
  process.stdout.write(
    "Verified home, course, four chapters, 404 and " +
      result.files +
      " assets for " +
      revision +
      ". AI available: " +
      result.available +
      ". No message was sent.\n",
  );
}
