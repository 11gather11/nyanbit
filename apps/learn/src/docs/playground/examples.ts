import * as v from "valibot";

const schema = v.object({
  "index.html": v.string(),
  "style.css": v.string(),
  "script.js": v.string(),
});
export type Files = v.InferOutput<typeof schema>;

/** 残しておいた文字から読む。ないときと、壊れているときは undefined */
export function restore(text: string | null | undefined): Files | undefined {
  const { success, output } = v.safeParse(v.pipe(v.string(), v.parseJson(), schema), text);
  return success ? output : undefined;
}

const sources = import.meta.glob<string>("../../../content/playground/*/*", {
  query: "?raw",
  import: "default",
  eager: true,
});

export function open(example: string): Files {
  const read = (file: string) => sources[`../../../content/playground/${example}/${file}`] ?? "";
  if (!read("index.html")) throw new Error(`見本がありません: ${example}`);
  return {
    "index.html": read("index.html"),
    "style.css": read("style.css"),
    // 学ぶ人に読んでもらう短い例は、練習問題と同じく .txt に置く
    "script.js": read("script.js") || read("script.txt"),
  };
}
