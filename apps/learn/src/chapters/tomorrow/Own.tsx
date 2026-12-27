import { m } from "$paraglide/messages";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

import { holds, inWords, linesOf, parse, wordsIn } from "../../condition";
import { Next } from "../../Frame";
import { Consult } from "../../part1/AskAI";
import { Code, Meaning, MemoList } from "./Code";
import { basic, code, requests, type Item } from "./model";

const items: readonly Item[] = [
  ...basic,
  { name: "ハンカチ", when: "今日だけ" },
  { name: "傘", when: "今日だけ" },
];

type Answer = { text: string; code: string; sample: boolean };
type Stage = "ask" | "reply" | "read" | "tried";

/** 場面が変わるのと同時に焦点を移す。描いた後に移すと、その間に押したキーが消える */
function Panel({ arrive, children }: { arrive: boolean; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!arrive) return;
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "nearest" });
  }, [arrive]);
  return (
    <div className="grid min-w-0 gap-sheet" ref={panel} tabIndex={-1}>
      {children}
    </div>
  );
}

export function Own({ done }: { done: () => void }) {
  const [draft, setDraft] = useState(requests.book.text);
  const [answer, setAnswer] = useState<Answer>();
  const [stage, setStage] = useState<Stage>("ask");
  function receive(next: Answer) {
    setAnswer(next);
    setStage("reply");
  }
  const condition = answer && parse(answer.code);

  return (
    <Panel key={stage} arrive={answer !== undefined}>
      {stage === "ask" || !answer || !condition ? (
        <Consult
          kind="tomorrow"
          real
          draft={draft}
          onEdit={setDraft}
          onAnswer={(text) => receive({ text: draft, code: text, sample: false })}
          onSample={() =>
            receive({
              text: requests.regardless.text,
              code: code(requests.regardless.plan).join(" "),
              sample: true,
            })
          }
        />
      ) : (
        <>
          <div className="your-line">
            <small>{answer.sample ? m.ch1_own_sample_label() : m.ch1_speaker_you()}</small>
            <p>{answer.text}</p>
          </div>
          <div className="message">
            <small>{answer.sample ? m.ch1_ai_reply_sample() : m.ch1_own_real_ai_code()}</small>
            <Code
              lines={linesOf(answer.code)}
              {...(stage === "reply" && { onRead: () => setStage("read") })}
            />
          </div>
          {stage === "reply" && <p>{m.ch1_tap_yellow_hint()}</p>}
          {stage === "read" && (
            <>
              <Meaning
                terms={wordsIn(answer.code)}
                summary={m.ch1_own_meaning_summary({ condition: inWords(condition) })}
              />
              <Next onClick={() => setStage("tried")}>{m.ch1_run_in_copy()}</Next>
            </>
          )}
          {stage === "tried" && (
            <>
              <h2>{m.ch1_copy_memo_heading()}</h2>
              <MemoList items={items} shown={(item) => holds(condition, item)} />
              <p>{m.ch1_own_decide_prompt()}</p>
              <Next onClick={done}>{m.ch1_own_worked_button()}</Next>
              <Button variant="secondary" onClick={() => setStage("ask")}>
                {m.ch1_own_retry_button()}
              </Button>
            </>
          )}
        </>
      )}
    </Panel>
  );
}
