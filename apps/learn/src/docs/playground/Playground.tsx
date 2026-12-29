import { m } from "$paraglide/messages";
import { lazy, Suspense, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Choices, Practice, Step } from "../practice";
import { CurrentCode } from "./Ask";
import { open, type Files } from "./examples";
import { explain } from "./explain";
import { useRun } from "./run";
import { Guide, Moves, stepsIn } from "./Try";

const Editor = lazy(() => import("./Editor"));

/** 広場で選べる見本の名前 */
const exampleLabel: Record<string, () => string> = {
  counter: m.docs_play_example_counter,
  blank: m.docs_play_example_blank,
};

const everyFile = ["index.html", "style.css", "script.js"] as const;

/** 1つのファイルとして、ダウンロードの場所に置く */
function keep(name: string, html: string) {
  // 先頭の印がないと、文字の種類を書いていないファイルを開いたときに、日本語が読めなくなる
  const url = URL.createObjectURL(new Blob(["\uFEFF", html], { type: "text/html" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

/** 書いたコードを動かして、結果を見る場所 */
function Result({ code, words }: { code: Files; words: boolean }) {
  const { frame, done, messages, mistake } = useRun(code);
  return (
    <>
      <p role="status">
        {mistake ? explain(mistake) : done ? m.docs_play_done() : m.docs_play_running()}
      </p>
      <iframe
        className="h-64 w-full @3xl:in-data-guided:h-48 border border-border bg-white"
        hidden={words}
        ref={frame}
        sandbox="allow-scripts allow-forms"
        title={m.docs_play_result()}
      />
      {messages.length > 0 && (
        <div aria-label={m.docs_play_console()} role="log">
          <ul className="grid gap-1 bg-muted p-3 text-caption">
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
  save,
  words = false,
  children,
}: {
  examples: readonly [string, ...string[]];
  /** 書き換えてもらうファイル。ほかのファイルは見本のまま動かす */
  files?: readonly (keyof Files)[];
  /** index.html を、この名前で手元に保存できるようにする */
  save?: string;
  /** 画面を使わない見本。コードから届いた文字だけを見せる */
  words?: boolean;
  /** コードの隣に1つずつ出す手順。Try を並べる */
  children?: ReactNode;
}) {
  const steps = stepsIn(children);
  const [step, setStep] = useState(0);
  const title = useRef<HTMLParagraphElement>(null);
  const [file, look] = useState(steps[0]?.props.file ?? files[0] ?? "script.js");
  const [example, choose] = useState(examples[0]);
  /** 書きかけのコード。見本を行き来しても残す */
  const [drafts, setDrafts] = useState<Record<string, Files>>({});
  const code = drafts[example] ?? open(example);
  return (
    <Practice
      label={m.docs_play_label()}
      guide={
        steps.length > 0 && (
          <CurrentCode value={code}>
            <Guide steps={steps} now={step} title={title} />
          </CurrentCode>
        )
      }
      moves={
        steps.length > 0 && (
          <Moves
            now={step}
            last={steps.length - 1}
            go={(next) => {
              // 題名が替わってからフォーカスを移さないと、前の手順の題名が読み上げられる
              flushSync(() => {
                setStep(next);
                look(steps[next]?.props.file ?? file);
              });
              title.current?.focus();
            }}
          />
        )
      }
    >
      {examples.length > 1 && (
        <div className="p-4">
          <Choices
            title={m.docs_play_choose()}
            options={examples.map((value) => ({ value, label: exampleLabel[value]?.() ?? value }))}
            value={example}
            choose={(next) => {
              choose(next);
              look(files[0] ?? "script.js");
            }}
          />
        </div>
      )}
      <Workspace
        key={example}
        code={code}
        write={(change) =>
          setDrafts((before) => ({
            ...before,
            [example]: { ...(before[example] ?? open(example)), ...change },
          }))
        }
        reset={() => setDrafts((before) => ({ ...before, [example]: open(example) }))}
        files={files}
        save={save}
        words={words}
        file={file}
        look={look}
      />
    </Practice>
  );
}

function Workspace({
  code,
  write,
  reset,
  files,
  save,
  words,
  file,
  look,
}: {
  code: Files;
  write: (change: Partial<Files>) => void;
  reset: () => void;
  files: readonly (keyof Files)[];
  save: string | undefined;
  words: boolean;
  file: keyof Files;
  look: (file: keyof Files) => void;
}) {
  /** 見本に戻すたびに、書く場所を作り直す */
  const [version, setVersion] = useState(0);
  const [ran, setRan] = useState<{ code: Files; round: number }>();
  // タブまで Suspense に入れると、欄を読み込む間に押したタブが効かない
  const editor = (
    <Suspense fallback={<p role="status">{m.docs_play_loading()}</p>}>
      <Editor
        key={`${file}${version}`}
        file={file}
        text={code[file]}
        change={(text) => write({ [file]: text })}
      />
    </Suspense>
  );
  return (
    <>
      <div className="grid gap-3 p-4">
        {files.length > 1 ? (
          <Tabs value={file} onValueChange={look}>
            <TabsList aria-label={m.docs_play_file()}>
              {files.map((value) => (
                <TabsTrigger key={value} value={value}>
                  {value}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value={file}>{editor}</TabsContent>
          </Tabs>
        ) : (
          editor
        )}
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setRan((before) => ({ code, round: (before?.round ?? 0) + 1 }))}>
            {m.docs_play_run()}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              reset();
              setRan(undefined);
              setVersion(version + 1);
            }}
          >
            {m.docs_play_reset()}
          </Button>
          {save && (
            <Button variant="outline" onClick={() => keep(save, code["index.html"])}>
              {m.docs_play_save()}
            </Button>
          )}
        </div>
      </div>
      <Step title={m.docs_play_result()}>
        {ran ? (
          <Result key={ran.round} code={ran.code} words={words} />
        ) : (
          <p>{m.docs_play_before()}</p>
        )}
      </Step>
    </>
  );
}
