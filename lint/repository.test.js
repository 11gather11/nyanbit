import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { isScalar, parse, parseDocument, visit } from "yaml";

const read = (path) => readFileSync(path, "utf8");

await test("Vite+ とバンドルされた vite-plus-core の版が揃う", () => {
  const { catalog, overrides } = parse(read("pnpm-workspace.yaml"));
  const vitePlus = JSON.parse(read("node_modules/vite-plus/package.json"));
  assert.equal(catalog["vite-plus"], vitePlus.version);
  assert.equal(catalog.vite, vitePlus.dependencies.vite);
  assert.equal(overrides["vite@*"], "catalog:");
});

await test("外部の Actions はコミットで固定し、更新用に版を残す", () => {
  const paths = globSync(".github/workflows/*.{yaml,yml}");
  assert.ok(paths.length);
  for (const path of paths) {
    const doc = parseDocument(read(path));
    assert.deepEqual(doc.errors, []);
    visit(doc, {
      Pair(_, { key, value }) {
        if (!isScalar(key) || key.value !== "uses") return;
        assert.ok(isScalar(value), path);
        const action = value.value;
        assert.match(action, /@[0-9a-f]{40}$/u, path + " " + action);
        assert.match(value.comment?.trim() ?? "", /^v?\d/u, path + " " + action);
      },
    });
  }
});

await test("GitHub が必須にしている web が通った後にだけ、本番の鍵を使う", () => {
  const { jobs } = parse(read(".github/workflows/ci.yml"));
  assert.equal(jobs.web.name ?? "web", "web");
  assert.equal(jobs.web.if, undefined);
  assert.equal(jobs.web.environment, undefined);
  for (const key of ["deploy", "release"]) {
    assert.deepEqual([jobs[key].needs].flat(), ["web"]);
    assert.ok(jobs[key].environment, key);
    assert.doesNotMatch(jobs[key].if, /always|failure|cancelled/u);
  }
});
