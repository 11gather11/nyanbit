import { m } from "$paraglide/messages";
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
        <h2>{m.ch4_screen_heading()}</h2>
        <Badge>{m.ch4_screen_badge()}</Badge>
      </SheetTitle>
      {tools.includes("editor") && (
        <section className="desk-pane" aria-label={m.ch4_screen_editor_aria()}>
          <b className="desk-name">index.html{draft !== file && m.ch4_screen_editor_unsaved()}</b>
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
                {m.ch4_screen_editor_rewrite({ heading })}
              </Button>
            ))}
          {draft !== file && (
            <Button variant="secondary" onClick={() => act({ type: "save" })}>
              <Save aria-hidden size={18} />
              {m.ch4_screen_editor_save()}
            </Button>
          )}
        </section>
      )}
      {tools.includes("terminal") && (
        <section className="desk-pane" aria-label={m.ch4_screen_terminal_label()}>
          <b className="desk-name">{m.ch4_screen_terminal_label()}</b>
          <pre className="code" role="status">
            {running ? m.ch4_screen_terminal_running() : "nyanbit-memo $"}
          </pre>
          <Button variant="secondary" onClick={() => act({ type: running ? "stop" : "run" })}>
            {running ? (
              <>
                <Square aria-hidden size={18} />
                {m.ch4_screen_terminal_stop()}
              </>
            ) : (
              <>
                <Play aria-hidden size={18} />
                {m.ch4_screen_terminal_run()}
              </>
            )}
          </Button>
        </section>
      )}
      {(tools.includes("browser") || tools.includes("page")) && (
        <section className="desk-pane" aria-label={m.ch4_screen_browser_aria()}>
          <b className="desk-name">http://localhost:3000</b>
          <div className="desk-page" role="status">
            {tab === "empty" && <p>{m.ch4_screen_browser_empty()}</p>}
            {tab === "refused" && <p>{m.ch4_screen_browser_refused()}</p>}
            {tab !== "empty" && tab !== "refused" && (
              <>
                <strong>{tab}</strong>
                <p>{m.ch4_screen_browser_items()}</p>
              </>
            )}
          </div>
          {tools.includes("browser") && (
            <Button variant="secondary" onClick={() => act({ type: "load" })}>
              <RotateCw aria-hidden size={18} />
              {tab === "empty" ? m.ch4_screen_browser_open() : m.ch4_screen_browser_reload()}
            </Button>
          )}
        </section>
      )}
      {goal(desk) && children(desk)}
    </>
  );
}
