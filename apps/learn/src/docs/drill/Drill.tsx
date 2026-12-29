import { m } from "$paraglide/messages";
import { lazy, Suspense, useState } from "react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

import type { Files } from "../playground/examples";
import { explain } from "../playground/explain";
import { useRun } from "../playground/run";
import { Practice } from "../practice";
import { drills } from "./drills";
import { filesOf, isVisible, readVerdict, withChecks } from "./parse";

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
      {drill.page && (
        <div className="grid gap-2 p-4">
          <p className="font-semibold">{m.drill_page()}</p>
          <pre className="whitespace-pre-wrap wrap-anywhere bg-muted p-3 text-caption">
            {drill.page}
          </pre>
        </div>
      )}
      <div className="grid gap-3 p-4">
        <Suspense fallback={<p role="status">{m.docs_play_loading()}</p>}>
          <Editor
            key={version}
            file={drill.target}
            label={m.drill_code({ title: drill.title })}
            text={code}
            change={write}
          />
        </Suspense>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() =>
              setRan((before) => ({
                files: filesOf(drill, code),
                round: (before?.round ?? 0) + 1,
              }))
            }
          >
            {m.docs_play_run()}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              write(drill.start);
              setRan(undefined);
              setVersion(version + 1);
            }}
          >
            {m.drill_reset()}
          </Button>
        </div>
        {ran && isVisible(drill) && (
          <Look key={`look-${ran.round}`} files={ran.files} title={drill.title} />
        )}
        {ran && (
          <Verdicts
            key={ran.round}
            files={ran.files}
            checks={drill.checks}
            title={m.drill_checking({ title: drill.title })}
          />
        )}
      </div>
      <div className="px-4 py-2">
        <Collapsible>
          <CollapsibleTrigger>{m.drill_answer()}</CollapsibleTrigger>
          <CollapsibleContent>
            <pre className="my-2 whitespace-pre-wrap wrap-anywhere bg-muted p-3 text-caption">
              {drill.answer}
            </pre>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </Practice>
  );
}

/** 学ぶ人が見て、触る画面。確認は別の枠で動かすので、押した回数などが混ざらない */
function Look({ files, title }: { files: Files; title: string }) {
  const { frame } = useRun(files);
  return (
    <iframe
      className="h-64 w-full border border-border bg-white"
      ref={frame}
      sandbox="allow-scripts allow-forms"
      title={title}
    />
  );
}

function Verdicts({ files, checks, title }: { files: Files; checks: string; title: string }) {
  const [checked] = useState(() => ({
    ...files,
    "script.js": withChecks(files["script.js"], checks),
  }));
  const { frame, done, messages, mistake } = useRun(checked, isVerdict);
  const read = messages.map(({ id, kind, text }) => ({
    id,
    kind,
    text,
    verdict: readVerdict(text),
  }));
  const verdicts = read.flatMap(({ verdict }) => verdict ?? []);
  const passed = verdicts.filter(({ ok }) => ok).length;
  return (
    <div className="relative grid gap-3 overflow-hidden" role="status">
      {/* display: none にすると並びや大きさが決まらず、CSSを確かめられない */}
      <iframe
        className="invisible absolute h-64 w-80"
        ref={frame}
        sandbox="allow-scripts allow-forms"
        title={title}
      />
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
