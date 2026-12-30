import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const docs = join(root, "apps/learn/content/docs");
const stages = ["screen", "server", "team", "release"];
/** このページで、配ったフォルダに切り替えて作り直す */
const RESTART = "screen/react";

export type Files = ReadonlyMap<string, string>;

/** 改行の形は、取り出し方で変わることがある */
const read = (path: string) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
/** 配るフォルダの中で動かしたときにできる物 */
const made = new Set(["node_modules", "dist", "data", ".env"]);

const fence =
  /^```\w+ title="([^"　]+)　(全体|今のコード|直したあと|いちばん下に足す)"\n(.*?)^```$/gms;

/** 本文に載せたコードを順番に当てはめて、各ページを終えたときのファイルを作る */
export function assemble(): Map<string, Files> {
  const steps = new Map<string, Files>();
  let files: Files = new Map();
  for (const page of stages.flatMap(pagesOf)) {
    if (page === RESTART) files = starter();
    files = apply(files, read(join(docs, `${page}.mdx`)), page);
    steps.set(page, files);
  }
  return steps;
}

function pagesOf(stage: string): string[] {
  const { pages }: { pages: string[] } = JSON.parse(read(join(docs, stage, "meta.json")));
  return pages.map((name) => `${stage}/${name}`);
}

/** 1ページ分の本文を当てはめる。途中までの本文を渡すと、そこまでの状態になる */
export function apply(before: Files, text: string, page: string): Files {
  const files = new Map(before);
  let now: { path: string; code: string } | undefined;
  for (const [, path = "", kind, code = ""] of text.matchAll(fence)) {
    const stop = (reason: string) => new Error(`${page} の ${path}: ${reason}\n${code}`);
    if (now && kind !== "直したあと") throw stop("前の「今のコード」に「直したあと」がありません");
    if (kind === "全体") {
      files.set(path, code);
      continue;
    }
    const old = files.get(path);
    if (old === undefined) throw stop("まだ作っていないファイルです");
    if (kind === "いちばん下に足す") files.set(path, `${old}\n${code}`);
    else if (kind === "今のコード") {
      if (old.split(code).length !== 2) throw stop("ちょうど1か所に見つかりません");
      now = { path, code };
    } else {
      if (now?.path !== path) throw stop("「今のコード」と違うファイルです");
      files.set(path, old.split(now.code).join(code));
      now = undefined;
    }
  }
  if (now) throw new Error(`${page} の ${now.path}: 「直したあと」がありません`);
  return files;
}

/** 段階2の途中で配る、React の最初のフォルダ */
export const starter = () => kit("start");

/** kits の中の、そのまま配るフォルダ */
export function kit(name: string): Files {
  const folder = join(root, "kits", name);
  return new Map(
    readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name))
      .map((path) => ({ path, parts: relative(folder, path).split(sep) }))
      .filter(({ parts }) => !made.has(parts[0] ?? ""))
      .map(({ path, parts }) => [parts.join("/"), read(path)]),
  );
}

/** 組み立てた物をフォルダに書き出す */
export function write(files: Files, folder: string) {
  for (const [path, code] of files) {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), code);
  }
}
