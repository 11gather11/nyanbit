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
            <small>{answer.sample ? "見本の文" : "あなた"}</small>
            <p>{answer.text}</p>
          </div>
          <div className="message">
            <small>{answer.sample ? "AIの返事（見本）" : "本物のAIが書いたコード"}</small>
            <Code
              lines={linesOf(answer.code)}
              {...(stage === "reply" && { onRead: () => setStage("read") })}
            />
          </div>
          {stage === "reply" && <p>黄色いところを押すと、意味が分かります。</p>}
          {stage === "read" && (
            <>
              <Meaning terms={wordsIn(answer.code)} summary={inWords(condition) + "物を出す"} />
              <Next onClick={() => setStage("tried")}>コピーで動かす</Next>
            </>
          )}
          {stage === "tried" && (
            <>
              <h2>コピーの「明日の持ち物」</h2>
              <MemoList items={items} shown={(item) => holds(condition, item)} />
              <p>あなたの希望どおりになりましたか？　返事が正しいかは、自分で決めます。</p>
              <Next onClick={done}>希望どおりになった</Next>
              <Button variant="secondary" onClick={() => setStage("ask")}>
                頼み方を変えて、もう一度
              </Button>
            </>
          )}
        </>
      )}
    </Panel>
  );
}
