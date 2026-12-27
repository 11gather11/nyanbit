import { createFileRoute } from "@tanstack/react-router";
import { setResponseHeader } from "@tanstack/react-start/server";

/** 枠の中の最初のページ。親から届いたページに入れ替える */
const receiver = `<!doctype html><title>結果</title><script>
addEventListener("message", (event) => {
  if (event.source !== parent) return;
  document.open();
  document.write(event.data);
  document.close();
});
parent.postMessage({ kind: "ready", text: "" }, "*");
</script>`;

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
