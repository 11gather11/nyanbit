import { m } from "$paraglide/messages";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import * as v from "valibot";

import { Cat } from "../Cat";
import { Choices, Practice, Press, Step } from "../practice";
import { adviseOn, type Advice } from "./advice";
import { open, type Example, type Files } from "./examples";

const Editor = lazy(() => import("./Editor"));

const incoming = v.object({
  kind: v.picklist(["ready", "done", "log", "error"]),
  text: v.string(),
});
const exampleLabel: Record<Example, () => string> = {
  condition: m.docs_play_example_condition,
  pack: m.docs_play_example_pack,
  bug: m.docs_play_example_bug,
  test: m.docs_play_example_test,
  books: m.docs_play_example_books,
  memo: m.docs_play_example_memo,
  counter: m.docs_play_example_counter,
  blank: m.docs_play_example_blank,
};

const advice: Record<Advice, () => string> = {
  name: m.docs_play_advice_name,
  symbol: m.docs_play_advice_symbol,
  part: m.docs_play_advice_part,
  other: m.docs_play_advice_other,
};
const everyFile = ["index.html", "style.css", "script.js"] as const;

/** 書いたコードを動かして、結果を見る場所 */
function Result({ code }: { code: Files }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [done, finish] = useState(false);
  const [mistake, setMistake] = useState<string>();
  const [messages, setMessages] = useState<{ kind: "log" | "error"; text: string; id: number }[]>(
    [],
  );
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      const target = frame.current?.contentWindow;
      if (!target || event.source !== target) return;
      const { success, output } = v.safeParse(incoming, event.data);
      if (!success) return;
      const { kind, text } = output;
      if (kind === "ready") target.postMessage(code, "*");
      else if (kind === "done") finish(true);
      else {
        if (kind === "error") setMistake((first) => first ?? text);
        setMessages((before) =>
          [...before, { kind, text, id: (before.at(-1)?.id ?? 0) + 1 }].slice(-50),
        );
      }
    };
    window.addEventListener("message", receive);
    // 受け取る準備ができてから枠を開く。先に開くと、最初の知らせを聞き逃す
    if (frame.current) frame.current.src = "/playground-frame";
    return () => window.removeEventListener("message", receive);
  }, [code]);
  return (
    <>
      <p className="flex min-h-11 items-center gap-3" role="status">
        <Cat mood={mistake ? "troubled" : done ? "happy" : "calm"} />
        <span>
          {mistake
            ? advice[adviseOn(mistake)]()
            : done
              ? m.docs_play_done()
              : m.docs_play_running()}
        </span>
      </p>
      <iframe
        className="h-64 w-full rounded-button border border-border bg-white"
        ref={frame}
        sandbox="allow-scripts allow-forms"
        title={m.docs_play_result()}
      />
      {messages.length > 0 && (
        <div aria-label={m.docs_play_console()} role="log">
          <ul className="grid gap-1 rounded-button bg-object p-3 text-caption">
            {messages.map(({ kind, text, id }) => (
              <li className="font-mono wrap-anywhere whitespace-pre-wrap" key={id}>
                {kind === "error" ? m.docs_play_error({ text }) : text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

export function Playground({
  examples,
  files = everyFile,
}: {
  examples: readonly [Example, ...Example[]];
  /** 書き換えてもらうファイル。ほかのファイルは見本のまま動かす */
  files?: readonly (keyof Files)[];
}) {
  const [example, choose] = useState(examples[0]);
  /** 書きかけのコード。見本を行き来しても残す */
  const [drafts, setDrafts] = useState<Partial<Record<Example, Files>>>({});
  return (
    <Practice label={m.docs_play_label()}>
      {examples.length > 1 && (
        <div className="p-4">
          <Choices
            title={m.docs_play_choose()}
            options={examples.map((value) => ({ value, label: exampleLabel[value]() }))}
            value={example}
            choose={choose}
          />
        </div>
      )}
      <Workspace
        key={example}
        code={drafts[example] ?? open(example)}
        write={(change) =>
          setDrafts((before) => ({
            ...before,
            [example]: { ...(before[example] ?? open(example)), ...change },
          }))
        }
        reset={() => setDrafts((before) => ({ ...before, [example]: open(example) }))}
        files={files}
      />
    </Practice>
  );
}

function Workspace({
  code,
  write,
  reset,
  files,
}: {
  code: Files;
  write: (change: Partial<Files>) => void;
  reset: () => void;
  files: readonly (keyof Files)[];
}) {
  const [file, look] = useState(files[0] ?? "script.js");
  /** 見本に戻すたびに、書く場所を作り直す */
  const [version, setVersion] = useState(0);
  const [ran, setRan] = useState<{ code: Files; round: number }>();
  return (
    <>
      <div className="grid gap-3 p-4">
        {files.length > 1 && (
          <Choices
            title={m.docs_play_file()}
            options={files.map((value) => ({ value, label: value }))}
            value={file}
            choose={look}
          />
        )}
        <Suspense fallback={<p role="status">{m.docs_play_loading()}</p>}>
          <Editor
            key={`${file}${version}`}
            file={file}
            text={code[file]}
            change={(text) => write({ [file]: text })}
          />
        </Suspense>
        <div className="flex flex-wrap gap-2">
          <Press
            main
            onClick={() => setRan((before) => ({ code, round: (before?.round ?? 0) + 1 }))}
          >
            {m.docs_play_run()}
          </Press>
          <Press
            onClick={() => {
              reset();
              setRan(undefined);
              setVersion(version + 1);
            }}
          >
            {m.docs_play_reset()}
          </Press>
        </div>
      </div>
      <Step title={m.docs_play_result()}>
        {ran ? <Result key={ran.round} code={ran.code} /> : <p>{m.docs_play_before()}</p>}
      </Step>
    </>
  );
}
