export type Files = Record<"index.html" | "style.css" | "script.js", string>;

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
