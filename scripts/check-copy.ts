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

function readMessages(filePath: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(readFileSync(filePath, "utf8"));
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error(`メッセージJSONの形式が不正です: ${filePath}`);
  }
  return Object.fromEntries(Object.entries(parsed));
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
    const messages = readMessages(filePath);
    const entries = extractSentenceEntries(messages);
    const label = basename(filePath);
    const text = entries.map((entry) => entry.text).join("\n");
    // 太字などを挟む文は、いくつかの文言に分かれている。用語は句点のない側にもあるので、全部を渡す
    allTexts.push(...Object.values(messages).filter((value) => typeof value === "string"));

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
