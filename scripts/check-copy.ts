import { spawnSync } from "node:child_process";
import { globSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LEARN_DIR = resolve(fileURLToPath(new URL("../apps/learn", import.meta.url)));
const SENTENCE_END = /[。！？]/;

export interface CopyEntry {
  key: string;
  text: string;
}

export function extractSentenceEntries(messages: Record<string, unknown>): CopyEntry[] {
  const entries: CopyEntry[] = [];
  for (const [key, value] of Object.entries(messages)) {
    if (key === "$schema" || typeof value !== "string") continue;
    const lines = value
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => SENTENCE_END.test(line));
    if (lines.length === 0) continue;
    entries.push({ key, text: lines.join("\n") });
  }
  return entries;
}

/** 教材の本文から、コードと書式の記号を除く。見出しや短い行も残す。key は行の番号 */
export function extractProse(source: string): CopyEntry[] {
  let inCode = false;
  return source.split("\n").flatMap((raw, index) => {
    if (raw.trimStart().startsWith("```")) {
      inCode = !inCode;
      return [];
    }
    if (inCode || /^(?:---|import |\|[\s|:-]+\|$)/.test(raw)) return [];
    const text = raw
      .split(/<\/?[A-Za-z][^>]*>/)
      .join("")
      .replace(/^(?:title|description): /, "")
      .replaceAll(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/^\s*(?:[-*>]|\d+\.|#+)\s+/, "")
      .replaceAll(/\*\*|`/g, "")
      .replaceAll(/\s*\|\s*/g, " ")
      .trim();
    return text ? [{ key: String(index + 1), text }] : [];
  });
}

function listCopyFiles(filter = ""): string[] {
  const files = globSync(["messages/ja/*.json", "content/**/*.{json,mdx}"], { cwd: LEARN_DIR })
    .filter((path) => !path.endsWith("meta.json") && path.includes(filter))
    .toSorted();
  if (files.length === 0) throw new Error(`文言のファイルが見つかりません: ${filter}`);
  return files.map((path) => resolve(LEARN_DIR, path));
}

type Copy = {
  /** 句点のある文 */
  entries: CopyEntry[];
  /** 用語を探す文字。太字などを挟む文はいくつかの文言に分かれていて、句点のない側にも用語がある */
  texts: string[];
};

function readCopy(filePath: string): Copy {
  const source = readFileSync(filePath, "utf8");
  if (filePath.endsWith(".mdx")) {
    const lines = extractProse(source);
    return {
      entries: lines.filter(({ text }) => SENTENCE_END.test(text)),
      texts: lines.map(({ text }) => text),
    };
  }
  const parsed: unknown = JSON.parse(source);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error(`文言のJSONの形式が不正です: ${filePath}`);
  }
  const groups: Record<string, unknown>[] = Array.isArray(parsed)
    ? parsed
    : [Object.fromEntries(Object.entries(parsed).filter(([key]) => key !== "$schema"))];
  return {
    entries: groups.flatMap(extractSentenceEntries),
    texts: groups.flatMap((group) =>
      Object.values(group).filter((value) => typeof value === "string"),
    ),
  };
}

function runSuiko(args: string[], input: string): number {
  const result = spawnSync("suiko", args, {
    input,
    encoding: "utf8",
    stdio: ["pipe", "inherit", "inherit"],
  });
  if (result.error) {
    const code = (result.error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      console.error("suiko が見つかりません。suiko をインストールしてから再実行してください。");
      return 1;
    }
    throw result.error;
  }
  return result.status ?? 1;
}

function parseArgs(argv: string[]): {
  dump: boolean;
  lintOnly: boolean;
  termsOnly: boolean;
  file?: string;
} {
  let dump = false;
  let lintOnly = false;
  let termsOnly = false;
  let file: string | undefined;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dump") dump = true;
    else if (arg === "--lint-only") lintOnly = true;
    else if (arg === "--terms-only") termsOnly = true;
    else if (arg === "--file") {
      file = argv[i + 1];
      i += 1;
    }
  }
  return file === undefined ? { dump, lintOnly, termsOnly } : { dump, lintOnly, termsOnly, file };
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  const files = listCopyFiles(options.file);
  const allTexts: string[] = [];

  for (const filePath of files) {
    const { entries, texts } = readCopy(filePath);
    const label = relative(LEARN_DIR, filePath);
    const text = entries.map((entry) => entry.text).join("\n");
    allTexts.push(...texts);

    if (options.dump) {
      process.stdout.write(`=== ${label} ===\n`);
      for (const entry of entries) {
        process.stdout.write(`${entry.key}: ${entry.text}\n`);
      }
      continue;
    }

    if (!options.termsOnly) {
      process.stdout.write(`=== lint: ${label} ===\n`);
      const status = runSuiko(["lint", "--reading-load", "-"], `${text}\n`);
      if (status !== 0) process.exit(status);
    }
  }

  if (!options.dump && !options.lintOnly) {
    process.stdout.write("=== terms: all ===\n");
    const status = runSuiko(["terms", "-"], `${allTexts.join("\n")}\n`);
    if (status !== 0) process.exit(status);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main();
}
