import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, basename, join } from "node:path";
import { fileURLToPath } from "node:url";

import pluginRules from "./plugin.js";

const compareFiles = (a, b) => a.join().localeCompare(b.join());

export function checkCases(cases) {
  const fixture = mkdtempSync(join(tmpdir(), "tsukurimichi-lint-"));
  try {
    const plugin = fileURLToPath(new URL("./plugin.js", import.meta.url));
    const config = join(fixture, ".oxlintrc.json");
    writeFileSync(
      config,
      JSON.stringify({
        jsPlugins: [{ name: "tsukurimichi", specifier: plugin }],
        categories: { correctness: "off", suspicious: "off" },
        rules: Object.fromEntries(
          Object.keys(pluginRules.rules).map((name) => ["tsukurimichi/" + name, "error"]),
        ),
      }),
    );
    for (const { file, code } of cases) {
      const path = join(fixture, file);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, code);
    }
    const result = spawnSync("vp", ["lint", "-c", config, "-f", "json", fixture], {
      cwd: fileURLToPath(new URL("..", import.meta.url)),
      encoding: "utf8",
    });
    assert.equal(result.status, 1, result.stderr || String(result.error));
    assert.ok(result.stdout, result.stderr);
    const { diagnostics } = JSON.parse(result.stdout);
    assert.deepEqual(
      diagnostics.map(({ filename, code }) => [basename(filename), code]).toSorted(compareFiles),
      cases
        .filter(({ rule }) => rule)
        .flatMap(({ file, rule }) =>
          [rule].flat().map((name) => [basename(file), `tsukurimichi(${name})`]),
        )
        .toSorted(compareFiles),
    );
  } finally {
    rmSync(fixture, { force: true, recursive: true });
  }
}
