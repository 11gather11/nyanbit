import { MessageCircle, UserRound } from "lucide-react";
import { useState } from "react";

import { SheetTitle } from "@/components/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { Next, Hint } from "../../Frame";
import { ObjectArt } from "../../part1/Items";
import { KitLink } from "../../part1/Kit";

export function Yui({ children }: { children: string }) {
  return (
    <div className="message">
      <div className="from">
        <span>
          <UserRound size={19} aria-hidden />
        </span>
        ユイさん
      </div>
      <p>{children}</p>
    </div>
  );
}

export function Concern({ done }: { done: () => void }) {
  return (
    <>
      <Yui>
        鍵と傘は、かばんに入れたよ。両方に印を付けたのに、まだここに傘が出てるの。傘も消してくれる？
      </Yui>
      <div className="items-line">
        <b>残り</b>
        <span className="mini-list">
          <span>
            <ObjectArt name="財布" />
            財布
          </span>
          <span>
            <ObjectArt name="青い傘" />傘
          </span>
        </span>
      </div>
      <Next onClick={done}>ユイさんに聞いてみる</Next>
    </>
  );
}

export function Interview({ done }: { done: (withPerson: boolean) => void }) {
  const [question, write] = useState("");
  return (
    <>
      <h2>まず、何と聞きますか？</h2>
      <p>自分の言葉で一言。声に出すか、下の欄に書いてみてください。</p>
      <label className="text-caption text-muted-foreground">
        練習の質問（書かなくてもOK）
        <textarea
          value={question}
          onChange={(e) => write(e.target.value)}
          rows={2}
          maxLength={180}
        />
      </label>
      <small>入力した質問は送信・保存されません。</small>
      <Hint title="聞き方のヒント">
        傘が画面から消えた<strong>後</strong>に、ユイさんは何をするのでしょう。
      </Hint>
      <Next onClick={() => done(false)}>会話の見本を試す</Next>
      <Hint title="二人で話してみる">
        相手だけに「ユイさん役.txt」を読んでもらいます。相手が書類を閉じたら、自分で考えた質問を聞いてみましょう。
        <KitLink />
        <Button variant="text" onClick={() => done(true)}>
          相手に聞けたので見本と比べる
        </Button>
      </Hint>
    </>
  );
}

const lines = [
  { ask: "荷造りのときは、何を見たい？", answer: "「残り」で、まだ入れていない物だけを見たいの。" },
  {
    ask: "そのあと、どうするの？",
    answer: "玄関で「全部」を開いて、傘に「入れた」の印があるか確かめたいな。",
  },
] as const;
export function Conversation({ done }: { done: () => void }) {
  const [spoken, set] = useState<number[]>([]);
  const both = spoken.length === lines.length;
  return (
    <>
      <SheetTitle>
        <h2>ユイさんに聞く</h2>
        <Badge>会話の見本</Badge>
      </SheetTitle>
      <div className="chat" role="log" aria-label="質問と返事">
        {spoken.map((i) => {
          const line = lines[i];
          return (
            line && (
              <div key={line.ask}>
                <p className="your-line">{line.ask}</p>
                <Yui>{line.answer}</Yui>
              </div>
            )
          );
        })}
      </div>
      {!both && (
        <p>{spoken.length ? "もう一つ聞いてみましょう。" : "先に聞きたい方を選んでください。"}</p>
      )}
      {lines.map((line, i) =>
        spoken.includes(i) ? null : (
          <Button
            variant="secondary"
            align="start"
            key={line.ask}
            onClick={() => set([...spoken, i])}
          >
            <MessageCircle aria-hidden size={17} />
            {line.ask}
          </Button>
        ),
      )}
      {both && <Next onClick={done}>直したい動きを言葉にする</Next>}
    </>
  );
}
