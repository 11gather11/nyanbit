export type Files = Record<"index.html" | "style.css" | "script.js", string>;

const sources = import.meta.glob<string>("../../../content/playground/*/*", {
  query: "?raw",
  import: "default",
  eager: true,
});

export type Example =
  | "condition"
  | "pack"
  | "bug"
  | "test"
  | "books"
  | "memo"
  | "counter"
  | "blank";

export function open(example: Example): Files {
  const read = (file: keyof Files) =>
    sources[`../../../content/playground/${example}/${file}`] ?? "";
  return {
    "index.html": read("index.html"),
    "style.css": read("style.css"),
    "script.js": read("script.js"),
  };
}
