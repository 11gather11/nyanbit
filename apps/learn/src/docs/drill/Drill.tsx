import { m } from "$paraglide/messages";
import { lazy, Suspense, useState } from "react";

import type { Files } from "../playground/examples";
import { explain } from "../playground/explain";
import { useRun } from "../playground/run";
import { Practice, Press } from "../practice";
import { drills, readVerdict, withChecks } from "./drills";

const Editor = lazy(() => import("../playground/Editor"));

const isVerdict = (text: string) => readVerdict(text) !== undefined;

/** 書いて動かすと、その場で合っているか分かる問題 */
export function Drill({ id }: { id: string }) {
  const drill = drills[id];
  if (!drill) throw new Error(`問題がありません: ${id}`);
  const [code, write] = useState(drill.start);
  const [version, setVersion] = useState(0);
  const [ran, setRan] = useState<{ files: Files; round: number }>();
  return (
    <Practice label={drill.title}>
      <div className="grid gap-3 p-4">
        <Suspense fallback={<p role="status">{m.docs_play_loading()}</p>}>
          <Editor
            key={version}
            file="script.js"
            label={m.drill_code({ title: drill.title })}
            text={code}
            change={write}
          />
        </Suspense>
        <div className="flex flex-wrap gap-2">
          <Press
            main
            onClick={() =>
              setRan((before) => ({
                files: {
                  "index.html": "",
                  "style.css": "",
                  "script.js": withChecks(code, drill.checks),
                },
                round: (before?.round ?? 0) + 1,
              }))
            }
          >
            {m.docs_play_run()}
          </Press>
          <Press
            onClick={() => {
              write(drill.start);
              setRan(undefined);
              setVersion(version + 1);
            }}
          >
            {m.drill_reset()}
          </Press>
        </div>
        {ran && <Verdicts key={ran.round} files={ran.files} title={drill.title} />}
      </div>
      <details className="p-4">
        <summary className="cursor-pointer">{m.drill_answer()}</summary>
        <pre className="mt-3 overflow-x-auto rounded-button bg-object p-3 text-caption">
          {drill.answer}
        </pre>
      </details>
    </Practice>
  );
}

function Verdicts({ files, title }: { files: Files; title: string }) {
  const { frame, done, messages, mistake } = useRun(files, isVerdict);
  const read = messages.map(({ id, kind, text }) => ({
    id,
    kind,
    text,
    verdict: readVerdict(text),
  }));
  const verdicts = read.flatMap(({ verdict }) => verdict ?? []);
  const passed = verdicts.filter(({ ok }) => ok).length;
  return (
    <div className="grid gap-3" role="status">
      <iframe className="hidden" ref={frame} sandbox="allow-scripts" title={title} />
      <p className="font-semibold">
        {mistake
          ? explain(mistake)
          : !done
            ? m.drill_running()
            : verdicts.length === 0
              ? m.drill_none()
              : passed === verdicts.length
                ? m.drill_all({ count: passed })
                : m.drill_some({ count: verdicts.length, passed })}
      </p>
      <ul className="grid gap-1">
        {read.map(({ id, kind, text, verdict }) =>
          verdict ? (
            <li key={id}>
              {verdict.ok ? m.drill_ok({ name: verdict.name }) : m.drill_ng({ name: verdict.name })}
              {!verdict.ok && (
                <span className="ms-4 block font-mono text-caption">
                  {m.drill_got({ got: verdict.got })}
                  <br />
                  {m.drill_want({ want: verdict.want })}
                </span>
              )}
            </li>
          ) : (
            <li className="font-mono text-caption wrap-anywhere" key={id}>
              {kind === "error" ? m.docs_play_error({ text }) : text}
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
