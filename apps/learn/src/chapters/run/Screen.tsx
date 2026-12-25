import { Play, RotateCw, Save, Square } from "lucide-react";
import { useReducer, type ReactNode } from "react";

import { SheetTitle } from "@/components/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { headings, operate, type Desk } from "./desk";

/** page は、再読み込みせずに見るだけのブラウザ */
type Tool = "terminal" | "editor" | "browser" | "page";

/** 画面の中の小さなPC。その場面で使う道具だけを出し、目当ての様子になったら続きを見せる */
export function Screen({
  from,
  tools,
  goal,
  children,
}: {
  from: Desk;
  tools: readonly Tool[];
  goal: (desk: Desk) => boolean;
  children: (desk: Desk) => ReactNode;
}) {
  const [desk, act] = useReducer(operate, from);
  const { running, draft, file, tab } = desk;
  return (
    <>
      <SheetTitle>
        <h2>画面の中のPC</h2>
        <Badge>画面で練習</Badge>
      </SheetTitle>
      {tools.includes("editor") && (
        <section className="desk-pane" aria-label="VS Codeで開いたファイル">
          <b className="desk-name">index.html{draft !== file && "　●　保存していません"}</b>
          <pre className="code">
            {"<h1>"}
            <mark>{draft}</mark>
            {"</h1>"}
          </pre>
          {headings
            .filter((heading) => heading !== draft)
            .map((heading) => (
              <Button
                variant="secondary"
                key={heading}
                onClick={() => act({ type: "write", to: heading })}
              >
                「{heading}」に書き換える
              </Button>
            ))}
          {draft !== file && (
            <Button variant="secondary" onClick={() => act({ type: "save" })}>
              <Save aria-hidden size={18} />
              保存する
            </Button>
          )}
        </section>
      )}
      {tools.includes("terminal") && (
        <section className="desk-pane" aria-label="ターミナル">
          <b className="desk-name">ターミナル</b>
          <pre className="code" role="status">
            {running ? "$ npm run dev\nメモを開けます:\nhttp://localhost:3000" : "nyanbit-memo $"}
          </pre>
          <Button variant="secondary" onClick={() => act({ type: running ? "stop" : "run" })}>
            {running ? (
              <>
                <Square aria-hidden size={18} />
                Ctrl + C で止める
              </>
            ) : (
              <>
                <Play aria-hidden size={18} />
                npm run dev を実行する
              </>
            )}
          </Button>
        </section>
      )}
      {(tools.includes("browser") || tools.includes("page")) && (
        <section className="desk-pane" aria-label="ブラウザ">
          <b className="desk-name">http://localhost:3000</b>
          <div className="desk-page" role="status">
            {tab === "empty" && <p>まだ何も開いていません。</p>}
            {tab === "refused" && <p>このサイトにアクセスできません</p>}
            {tab !== "empty" && tab !== "refused" && (
              <>
                <strong>{tab}</strong>
                <p>鍵　財布</p>
              </>
            )}
          </div>
          {tools.includes("browser") && (
            <Button variant="secondary" onClick={() => act({ type: "load" })}>
              <RotateCw aria-hidden size={18} />
              {tab === "empty" ? "このURLを開く" : "再読み込みする"}
            </Button>
          )}
        </section>
      )}
      {goal(desk) && children(desk)}
    </>
  );
}
