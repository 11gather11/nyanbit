import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { globSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { test } from "node:test";

import { isScalar, parse, parseDocument, visit } from "yaml";

import playwright from "../apps/learn/playwright.config.ts";

const read = (path) => readFileSync(path, "utf8");

await test("Vite+ とバンドルされた vite-plus-core の版が揃う", () => {
  const { catalog, overrides } = parse(read("pnpm-workspace.yaml"));
  const vitePlus = JSON.parse(read("node_modules/vite-plus/package.json"));
  assert.equal(catalog["vite-plus"], vitePlus.version);
  assert.equal(catalog.vite, vitePlus.dependencies.vite);
  assert.equal(overrides["vite@*"], "catalog:");
});

await test("外部の Actions はコミットで固定し、更新用に版を残す", () => {
  const paths = globSync(".github/{workflows,actions/*}/*.{yaml,yml}");
  assert.ok(paths.length);
  for (const path of paths) {
    const doc = parseDocument(read(path));
    assert.deepEqual(doc.errors, []);
    visit(doc, {
      Pair(_, { key, value }) {
        if (!isScalar(key) || key.value !== "uses") return;
        assert.ok(isScalar(value), path);
        const action = value.value;
        if (action.startsWith("./")) return;
        assert.match(action, /@[0-9a-f]{40}$/u, path + " " + action);
        assert.match(value.comment?.trim() ?? "", /^v?\d/u, path + " " + action);
      },
    });
  }
});

await test("本番の鍵は、すべての検査をまとめた Check が通った後にだけ使う", () => {
  const { jobs } = parse(read(".github/workflows/ci.yml"));
  const { check, deploy, release, ...checks } = jobs;
  assert.equal(check.name, "Check");
  assert.equal(check.if, "always()");
  assert.deepEqual(check.needs.toSorted(), Object.keys(checks).toSorted());
  for (const [key, job] of Object.entries({ ...checks, check })) {
    assert.equal(job.environment, undefined, key);
  }
  for (const [key, job] of Object.entries({ deploy, release })) {
    assert.deepEqual([job.needs].flat(), ["check"]);
    assert.ok(job.environment, key);
    assert.doesNotMatch(job.if, /always|failure|cancelled/u);
  }
});

await test("Check は、成功していない検査や、別のビルドを調べた組があれば落ち、画面の試験はどの組も動く", () => {
  const { check, test_web } = parse(read(".github/workflows/ci.yml")).jobs;
  const { project } = test_web.strategy.matrix;
  assert.deepEqual(
    project,
    playwright.projects.map(({ name }) => name),
  );
  const names = project.map((name) => "build_" + name);
  assert.deepEqual(Object.keys(test_web.outputs), names);

  const exitCode = (result, digests) =>
    spawnSync("bash", ["-e", "-c", check.steps[0].run], {
      env: {
        ...process.env,
        RESULTS: JSON.stringify({
          lint: { result, outputs: {} },
          test_web: {
            result: "success",
            outputs: Object.fromEntries(names.map((name, index) => [name, digests[index]])),
          },
        }),
      },
    }).status;
  assert.equal(exitCode("success", ["a", "a"]), 0);
  for (const result of ["failure", "cancelled", "skipped"]) {
    assert.equal(exitCode(result, ["a", "a"]), 1, result);
  }
  assert.equal(exitCode("success", ["a", "b"]), 1);
  assert.equal(exitCode("success", ["", ""]), 1);
  assert.equal(exitCode("success", []), 1);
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

await test("自前の CSS は、要素に当たる規則をすべて @layer に入れる", () => {
  const vite = createRequire(resolve("apps/learn/package.json")).resolve("vite");
  const postcss = createRequire(vite)("postcss");
  // layer のほかは、中のセレクタに見えるものが要素に直接当たらないか、Tailwind が層に入れる
  const allowed = new Set(["layer", "theme", "utility", "custom-variant", "keyframes"]);
  const unlayered = (node) => {
    if (node.type === "rule") return [node.selector];
    if (node.type === "atrule" && allowed.has(node.name)) return [];
    return (node.nodes ?? []).flatMap(unlayered);
  };
  const paths = globSync("apps/learn/src/**/*.css");
  assert.ok(paths.length);
  const found = paths.flatMap((path) =>
    unlayered(postcss.parse(read(path))).map((selector) => path + " " + selector),
  );
  assert.deepEqual(found, []);
});

/** 使う側は、文言なら m.名前、CSS の変数なら var(--名前) か、名前の後ろ半分のクラスで書く */
const learnSource = () =>
  globSync("apps/learn/src/**/*.{ts,tsx,css}")
    .map((path) => read(path))
    .join("\n");

await test("使っていない文言を残さない", () => {
  const used = new Set(learnSource().match(/\bm\.\w+/g));
  const messages = Object.keys(JSON.parse(read("apps/learn/messages/ja/ui.json")));
  assert.deepEqual(
    messages.filter((key) => key !== "$schema" && !used.has("m." + key)),
    [],
  );
});

await test("使っていない色や大きさの変数を残さない", () => {
  const source = learnSource();
  const declared = ["theme", "art"].flatMap((name) =>
    [...read(`apps/learn/src/styles/${name}.css`).matchAll(/^\s+(--[a-z][\w-]*):/gm)].map(
      ([, variable]) => variable,
    ),
  );
  assert.ok(declared.length);
  const unused = [...new Set(declared)].filter((variable) => {
    // 行の高さは、同じ名前の文字の大きさと一緒に効く
    if (variable.endsWith("--line-height") || variable.startsWith("--default-")) return false;
    if (source.includes(`var(${variable})`)) return false;
    if (variable.startsWith("--art-")) return true;
    const utility = variable.replace(/^--[a-z]+-/, "");
    return !new RegExp(`[a-z]-${utility}(?![\\w-])`).test(
      source.replaceAll(/^\s+--[a-z][\w-]*:/gm, ""),
    );
  });
  assert.deepEqual(unused, []);
});

await test("どこにも書いていない色や大きさの変数を使わない", () => {
  const source = learnSource();
  const declared = new Set(source.match(/--[a-z][\w-]*(?=:)/g));
  // 名前が --fd- で始まるものは Fumadocs の CSS が決める
  const missing = [...source.matchAll(/var\((--[a-z][\w-]*)\)/g)]
    .map(([, variable]) => variable)
    .filter((variable) => !declared.has(variable) && !variable.startsWith("--fd-"));
  assert.deepEqual([...new Set(missing)], []);
});

await test("README と開発ツールが使うアイコンは、サイトのロゴと同じ", () => {
  assert.equal(read("assets/icon.svg"), read("apps/learn/public/logo.svg"));
});
