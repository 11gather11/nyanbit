export type Files = Record<"index.html" | "style.css" | "script.js", string>;

const sources = import.meta.glob<string>("../../../content/playground/*/*", {
  query: "?raw",
  import: "default",
  eager: true,
});

export function open(example: string): Files {
  const read = (file: keyof Files) =>
    sources[`../../../content/playground/${example}/${file}`] ?? "";
  if (!read("index.html")) throw new Error(`見本がありません: ${example}`);
  return {
    "index.html": read("index.html"),
    "style.css": read("style.css"),
    "script.js": read("script.js"),
  };
}
