import { globSync, readFileSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import * as v from "valibot";

const content = fileURLToPath(new URL("../../content/", import.meta.url));
const sentence = v.pipe(v.string(), v.nonEmpty());

const Story = v.strictObject({
  name: sentence,
  year: v.pipe(v.number(), v.integer()),
  hook: sentence,
  before: sentence,
  trouble: sentence,
  answer: sentence,
  spread: sentence,
  next: v.optional(sentence),
  sources: v.pipe(
    v.array(v.strictObject({ title: sentence, url: v.pipe(v.string(), v.url()) })),
    v.minLength(1),
  ),
});
export type Origin = v.InferOutput<typeof Story> & {
  id: string;
  /** その技術の話を置いたページ */
  page?: { path: string; title: string };
};

/** 段階のページを先に見る。段階と解説の両方に置いた話は、段階のほうへ案内する */
const order = ["start", "screen", "server", "team", "release", "guide"];

/** ページの置き場所。技術の id から引く */
function pages() {
  const found = new Map<string, { path: string; title: string }>();
  for (const folder of order) {
    for (const file of globSync(join(content, "docs", folder, "*.mdx")).toSorted()) {
      const text = readFileSync(file, "utf8");
      const title = /^title: (.+)$/m.exec(text)?.[1] ?? "";
      const path = relative(join(content, "docs"), file)
        .replaceAll("\\", "/")
        .replace(/(\/index)?\.mdx$/, "");
      for (const [, id = ""] of text.matchAll(/<Origin id="([\w-]+)"/g)) {
        if (!found.has(id)) found.set(id, { path, title });
      }
    }
  }
  return found;
}

/** 技術の生まれた話を、古い順に読む。正本は content/origins で、ページを作るときにだけ使う */
export function readOrigins(): Origin[] {
  const places = pages();
  const stories: Origin[] = [];
  for (const file of globSync(join(content, "origins", "*.json"))) {
    const id = basename(file, ".json");
    const page = places.get(id);
    const story = v.parse(Story, JSON.parse(readFileSync(file, "utf8")));
    stories.push({ ...story, id, ...(page && { page }) });
  }
  return stories.toSorted((a, b) => a.year - b.year || a.id.localeCompare(b.id));
}
