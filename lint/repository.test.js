import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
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

await test("GitHub が必須にしている Check が通った後にだけ、本番の鍵を使う", () => {
  const { jobs } = parse(read(".github/workflows/ci.yml"));
  assert.equal(jobs.check.name, "Check");
  assert.equal(jobs.check.if, undefined);
  assert.equal(jobs.check.environment, undefined);
  for (const key of ["deploy", "release"]) {
    assert.deepEqual([jobs[key].needs].flat(), ["check"]);
    assert.ok(jobs[key].environment, key);
    assert.doesNotMatch(jobs[key].if, /always|failure|cancelled/u);
  }
});

await test("React Compiler が、画面のどの部品と Hook も諦めずに変換する", () => {
  const { transformSync } = createRequire(resolve("apps/learn/package.json"))(
    "oxc-transform-react",
  );
  const paths = globSync("apps/learn/src/**/*.{ts,tsx}");
  assert.ok(paths.length);
  // lint の react/todo や react/invariant が知らせない諦めもあるので、コンパイラに直接聞く
  const skipped = paths.flatMap((path) =>
    transformSync(path, read(path), {
      reactCompiler: { reportDiagnostics: true },
    }).errors.map(({ message }) => path + " " + message),
  );
  assert.deepEqual(skipped, []);
});
