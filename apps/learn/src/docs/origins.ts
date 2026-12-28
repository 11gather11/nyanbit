import { globSync, readFileSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import * as v from "valibot";

const docs = fileURLToPath(new URL("../../content/docs/", import.meta.url));
const line = v.pipe(v.string(), v.nonEmpty());
const Story = v.object({
  name: line,
  /** 何に困って生まれたか */
  hook: line,
  year: v.pipe(v.string(), v.regex(/^\d{4}$/), v.transform(Number)),
});
type Page = { path: string; title: string };
export type Origin = v.InferOutput<typeof Story> & {
  id: string;
  file: string;
  /** その技術が出てくる、段階と解説のページ */
  usedIn: Page[];
};

/** 入口と年表に出す分 */
export const entryKeys = ["id", "name", "year", "hook"] as const;
export type Entry = Pick<Origin, (typeof entryKeys)[number]>;

/** 段階のページを、解説より先に案内する */
const order = ["start", "screen", "server", "team", "release", "guide"];

const read = (file: string) => {
  const text = readFileSync(file, "utf8");
  const head = (name: string) => new RegExp(`^${name}: (.+)$`, "m").exec(text)?.[1];
  return { text, head };
};

/** 技術の id から、`<Origin id>` を置いたページを引く */
function placements() {
  const found = new Map<string, Page[]>();
  for (const folder of order) {
    for (const file of globSync(join(docs, folder, "*.mdx")).toSorted()) {
      const { text, head } = read(file);
      const path = relative(docs, file)
        .replaceAll("\\", "/")
        .replace(/(\/index)?\.mdx$/, "");
      for (const [, id = ""] of text.matchAll(/<Origin id="([\w-]+)"/g)) {
        found.set(id, [...(found.get(id) ?? []), { path, title: head("title") ?? "" }]);
      }
    }
  }
  return found;
}

/** 技術の歴史のページを、古い順に読む。ページを作るときにだけ使う */
export function readOrigins(): Origin[] {
  const places = placements();
  const stories: Origin[] = [];
  for (const file of globSync(join(docs, "history", "**", "*.mdx"))) {
    const id = basename(file, ".mdx");
    if (id === "index") continue;
    const { head } = read(file);
    const story = v.parse(
      Story,
      { name: head("title"), hook: head("description"), year: head("year") },
      { message: ({ message }) => `${id}: ${message}` },
    );
    stories.push({ ...story, id, file, usedIn: places.get(id) ?? [] });
  }
  return stories.toSorted((a, b) => a.year - b.year || a.id.localeCompare(b.id));
}
