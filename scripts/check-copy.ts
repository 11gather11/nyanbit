import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MESSAGES_DIR = resolve(fileURLToPath(new URL("../apps/learn/messages/ja", import.meta.url)));
const SENTENCE_END = /[。！？]/;

export interface CopyEntry {
  key: string;
  text: string;
}

/** 太字などを挟むために分けた文。_before と _after、_part1 と _part2 などを続けて読む */
const FRAGMENT =
  /_(?:(?:before|after)(?:_shortcut)?|part\d+|term(?:_\w+)?|emphasis|file|service|link|body)$/;

function joinFragments(messages: Record<string, unknown>): [string, string][] {
  const joined = new Map<string, string>();
  for (const [key, value] of Object.entries(messages)) {
    if (key === "$schema" || typeof value !== "string") continue;
    const sentence = key.replace(FRAGMENT, "");
    joined.set(sentence, (joined.get(sentence) ?? "") + value);
  }
  return [...joined];
}

export function extractSentenceEntries(messages: Record<string, unknown>): CopyEntry[] {
  const entries: CopyEntry[] = [];
  for (const [key, value] of joinFragments(messages)) {
    const lines = value
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => SENTENCE_END.test(line));
    if (lines.length === 0) continue;
    entries.push({ key, text: lines.join("\n") });
  }
  return entries;
}

function listMessageFiles(filter?: string): string[] {
  const files = readdirSync(MESSAGES_DIR)
    .filter((name) => name.endsWith(".json"))
    .toSorted();
  if (!filter) return files.map((name) => join(MESSAGES_DIR, name));
  const target = filter.endsWith(".json") ? filter : `${filter}.json`;
  const matched = files.filter((name) => name === target);
  if (matched.length === 0) {
    throw new Error(`メッセージファイルが見つかりません: ${target}`);
  }
  return matched.map((name) => join(MESSAGES_DIR, name));
}

function readEntries(filePath: string): CopyEntry[] {
  const parsed: unknown = JSON.parse(readFileSync(filePath, "utf8"));
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error(`メッセージJSONの形式が不正です: ${filePath}`);
  }
  return extractSentenceEntries(Object.fromEntries(Object.entries(parsed)));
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
  const files = listMessageFiles(options.file);
  const allTexts: string[] = [];

  for (const filePath of files) {
    const entries = readEntries(filePath);
    const label = basename(filePath);
    const text = entries.map((entry) => entry.text).join("\n");
    allTexts.push(text);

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
