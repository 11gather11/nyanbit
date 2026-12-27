export type Files = Record<"index.html" | "style.css" | "script.js", string>;
export type Message = { kind: "log" | "error"; text: string };

/** 書いたコードの出力とエラーを、親のページに知らせる。書いた人の環境で動くので、文字だけを渡す */
const report = `
const send = (kind, text) => parent.postMessage({ kind, text }, "*");
const show = (value) => {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
};
for (const name of ["log", "warn", "error"]) {
  console[name] = (...values) => send(name === "error" ? "error" : "log", values.map(show).join(" "));
}
addEventListener("error", (event) => send("error", event.message));
addEventListener("unhandledrejection", (event) => send("error", String(event.reason)));
`;

/** 書いたコードの次に動く。エラーで止まっていても動くので、成功したかは error の有無で見る */
const done = 'parent.postMessage({ kind: "done", text: "" }, "*");';

/** 3つのファイルを、1枚のページにまとめる */
export function assemble(files: Files): string {
  const script = files["script.js"].replaceAll(/<\/script/gi, "<\\/script");
  const style = files["style.css"].replaceAll(/<\/style/gi, "<\\/style");
  return [
    '<!doctype html><html lang="ja"><head><meta charset="utf-8">',
    `<script>${report}</script><style>${style}</style></head>`,
    `<body>${files["index.html"]}<script type="module">${script}</script><script type="module">${done}</script></body></html>`,
  ].join("\n");
}
