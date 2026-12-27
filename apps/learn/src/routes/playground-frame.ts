import { createFileRoute } from "@tanstack/react-router";
import { setResponseHeader } from "@tanstack/react-start/server";

/**
 * 枠の中で、親から届いた3つのファイルを動かす。
 * CSS とコードは HTML を読み終えてから部品として足す。HTML に閉じ忘れがあっても、コードと知らせが巻き込まれない
 */
// 名前が外に残ると、書いたコードの同じ名前とぶつかるので、全体を { } で囲む
const receiver = `<!doctype html><title>結果</title><script>{
const send = (kind, text = "") => parent.postMessage({ kind, text }, "*");
const show = (value) => {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
};
const put = (place, name, text) => {
  const part = document.createElement(name);
  part.textContent = text;
  if (name === "script") {
    part.type = "module";
    // 足した順に動かす。最後の知らせが、書いたコードを追い越さないようにする
    part.async = false;
  }
  place.append(part);
};
addEventListener("message", ({ source, data }) => {
  if (source !== parent) return;
  document.open();
  for (const name of ["log", "warn", "error"]) {
    console[name] = (...values) => send(name === "error" ? "error" : "log", values.map(show).join(" "));
  }
  addEventListener("error", (event) => send("error", event.message));
  addEventListener("unhandledrejection", (event) => send("error", String(event.reason)));
  document.write('<!doctype html><html lang="ja"><meta charset="utf-8">' + data["index.html"]);
  document.close();
  put(document.head, "style", data["style.css"]);
  put(document.body, "script", data["script.js"]);
  put(document.body, "script", 'parent.postMessage({ kind: "done", text: "" }, "*")');
});
send("ready");
}</script>`;

/** sandbox で別のサイトとして扱い、通信も止める。書いたコードから、教材の記録や外のサイトに触れさせない */
const framePolicy = [
  "sandbox allow-scripts allow-forms",
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "img-src data:",
  "form-action 'none'",
  "base-uri 'none'",
  "frame-ancestors 'self'",
].join("; ");

function framePage() {
  // ページ全体の決まりが先に付いているので、Response の側ではなくここで置き換える
  setResponseHeader("Content-Security-Policy", framePolicy);
  return new Response(receiver, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}

export const Route = createFileRoute("/playground-frame")({
  server: { handlers: { GET: framePage } },
});
