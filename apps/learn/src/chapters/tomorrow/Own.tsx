import { useRef, useState } from "react";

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

export function Own({ done }: { done: () => void }) {
  const [draft, setDraft] = useState(requests.book.text);
  const [answer, setAnswer] = useState<Answer>();
  const [stage, setStage] = useState<Stage>("ask");
  const top = useRef<HTMLDivElement>(null);

  function show(next: Stage) {
    setStage(next);
    requestAnimationFrame(() => {
      top.current?.focus({ preventScroll: true });
      top.current?.scrollIntoView({ block: "nearest" });
    });
  }
  function receive(next: Answer) {
    setAnswer(next);
    show("reply");
  }
  const condition = answer && parse(answer.code);

  return (
    <div className="grid min-w-0 gap-sheet" ref={top} tabIndex={-1}>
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
              {...(stage === "reply" && { onRead: () => show("read") })}
            />
          </div>
          {stage === "reply" && <p>黄色いところを押すと、意味が分かります。</p>}
          {stage === "read" && (
            <>
              <Meaning terms={wordsIn(answer.code)} summary={inWords(condition) + "物を出す"} />
              <Next onClick={() => show("tried")}>コピーで動かす</Next>
            </>
          )}
          {stage === "tried" && (
            <>
              <h2>コピーの「明日の持ち物」</h2>
              <MemoList items={items} shown={(item) => holds(condition, item)} />
              <p>あなたの希望どおりになりましたか？　返事が正しいかは、自分で決めます。</p>
              <Next onClick={done}>希望どおりになった</Next>
              <Button variant="secondary" onClick={() => show("ask")}>
                頼み方を変えて、もう一度
              </Button>
            </>
          )}
        </>
      )}
    </div>
  );
}
