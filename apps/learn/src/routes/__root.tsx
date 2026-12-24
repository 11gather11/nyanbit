import { createRootRoute, HeadContent, Link, Scripts } from "@tanstack/react-router";
import type { ReactNode } from "react";

import stylesheet from "../styles/app.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#f8f7f0" },
      { title: "Nyanbit｜持ち物メモで学ぶ、はじめてのPCとAI" },
      {
        name: "description",
        content:
          "AIの提案を自分で試して、使うかどうか決める。持ち物メモを直しながら、PCとAIの基礎を学べます。",
      },
    ],
    links: [
      { rel: "icon", href: "/cat.svg" },
      { rel: "stylesheet", href: stylesheet },
    ],
  }),
  shellComponent: Document,
  notFoundComponent: () => (
    <main className="mx-auto my-[16vh] max-w-[34rem] p-6 [&_a]:text-entry-link [&_a]:decoration-auto">
      <h1>ページが見つかりません</h1>
      <Link to="/">教材を開く</Link>
    </main>
  ),
  errorComponent: () => (
    <main className="mx-auto my-[16vh] max-w-[34rem] p-6 [&_a]:text-entry-link [&_a]:decoration-auto">
      <h1>教材を開けませんでした</h1>
      <p>インターネットに接続して、もう一度開いてください。</p>
      <a href="/">教材を開き直す</a>
    </main>
  ),
});

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <HeadContent />
      </head>
      <body>
        <noscript>この教材を動かすには、ブラウザの設定でJavaScriptを有効にしてください。</noscript>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
