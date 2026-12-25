import { useRef, useState, type ReactNode } from "react";
import * as v from "valibot";

import { SheetTitle } from "@/components/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { Frame, Next, NextChapter } from "../../Frame";
import { ObjectArt, ObjectRow } from "../../part1/Items";
import { useChapter } from "../../progress";
import { chapter } from "./chapter";
import { MemoList, PlanCode, PlanMeaning } from "./Code";
import { Lab } from "./Lab";
import {
  basic,
  choices,
  connected,
  fits,
  meaning,
  reply,
  requestIds,
  requests,
  shows,
  trialItem,
  type Item,
  type Plan,
  type RequestId,
} from "./model";
import { Own } from "./Own";

const guesses = ["出る", "出ない", "分からない"] as const;
const state = v.strictObject({
  sent: v.pipe(
    v.array(v.picklist(requestIds)),
    v.maxLength(3),
    v.check((sent) => connected(sent)),
  ),
  guesses: v.pipe(v.array(v.picklist(guesses)), v.maxLength(3)),
  used: v.boolean(),
});
const initial: v.InferOutput<typeof state> = { sent: [], guesses: [], used: false };

/** 頼む、読む、予想する、動かす、を案ごとに繰り返す。場面の名前は回ごとに違う */
const rounds = [
  { ask: "ask", reply: "reply", predict: "predict", result: "result", everyday: "everyday" },
  { ask: "ask2", reply: "reply2", predict: "predict2", result: "result2", everyday: "everyday2" },
  { ask: "ask3", reply: "reply3", predict: "predict3", result: "result3", everyday: "everyday3" },
] as const;

function Said({ request }: { request: RequestId }) {
  return (
    <div className="your-line">
      <small>あなた</small>
      <p>{requests[request].text}</p>
    </div>
  );
}

function Reply({ plan, done }: { plan: Plan; done: () => void }) {
  const [read, setRead] = useState(false);
  const message = useRef<HTMLDivElement>(null);
  return (
    <>
      <div className="message" ref={message} tabIndex={-1}>
        <small>AIの返事（見本）</small>
        <p>{reply(plan)}</p>
        <PlanCode
          plan={plan}
          {...(!read && {
            onRead: () => {
              setRead(true);
              message.current?.focus({ preventScroll: true });
            },
          })}
        />
      </div>
      {read ? (
        <div className="grid gap-sheet" role="status">
          <h2>黄色いところの意味</h2>
          <PlanMeaning plan={plan} />
        </div>
      ) : (
        <p>読むのは黄色いところだけです。押すと、意味が分かります。</p>
      )}
      {read && (
        <>
          <Next onClick={done}>コピーで動かす</Next>
          <small>コピーは、元のメモと同じものです。何を試しても、元のメモは変わりません。</small>
        </>
      )}
    </>
  );
}

export default function Tomorrow() {
  const nav = useChapter(chapter, state, initial);
  const { step, data, go } = nav;
  const { sent, used } = data;
  const last = sent.at(-1);
  const adopted = last && requests[last].plan;

  function scene(stage: number, title: ReactNode, intro: ReactNode, content: ReactNode) {
    return (
      <Frame
        nav={nav}
        stage={stage}
        title={title}
        intro={intro}
        wide={step === "lab"}
        pictureOnPhone={step === "memo" || step === "end"}
      >
        {content}
      </Frame>
    );
  }

  const index = rounds.findIndex((names) => Object.values(names).some((name) => name === step));
  const round = rounds[index];
  const request = sent[index];
  const plan = request && requests[request].plan;
  const trial: Item = { name: trialItem(sent.slice(0, index + 1)), when: "今日だけ" };

  function ask() {
    const before = sent[index - 1];
    return scene(
      2,
      !before ? (
        <>
          AIに
          <br />
          <mark>何と頼みますか？</mark>
        </>
      ) : before === "handkerchief" ? (
        <>
          名前ではなく、
          <br />
          <mark>何を伝えますか？</mark>
        </>
      ) : (
        <>
          今の結果を、
          <br />
          <mark>どう伝えますか？</mark>
        </>
      ),
      !before ? (
        <>
          <strong>生成AI</strong>は、言葉で頼むと文章やコードを書いてくれる道具です。
        </>
      ) : (
        before === "handkerchief" && "名前を一つずつ外しても、別の物がまた出てしまいました。"
      ),
      <>
        <h2>送る文を選んでください</h2>
        {choices(before).map((id) => (
          <Button
            variant="secondary"
            align="start"
            key={id}
            onClick={() =>
              go(rounds[index]?.reply ?? "reply", {
                sent: [...sent.slice(0, index), id],
                guesses: data.guesses.slice(0, index),
                used: false,
              })
            }
          >
            {requests[id].text}
          </Button>
        ))}
        <small>ここでは、教材が用意した返事の見本を使います。文は外に送りません。</small>
      </>,
    );
  }

  switch (step) {
    case "ask":
    case "ask2":
    case "ask3":
      return ask();
    case "reply":
    case "reply2":
    case "reply3":
      if (!request || !plan || !round) return ask();
      return scene(
        2,
        <>
          AIの返事を
          <br />
          <mark>読んでみる</mark>
        </>,
        index === 0 && (
          <>
            <strong>コード</strong>は、コンピューターへの指示を決まった書き方で表したものです。
          </>
        ),
        <>
          <Said request={request} />
          <Reply plan={plan} done={() => go(index === 0 ? "copy" : round.predict)} />
        </>,
      );
    case "predict":
    case "predict2":
    case "predict3":
      if (!plan || !round) return ask();
      return scene(
        3,
        <>
          {trial.name}は、
          <br />
          <mark>明日も出ますか？</mark>
        </>,
        <>{trial.name}は今日だけ使います。明日は持っていきません。</>,
        <>
          <ObjectRow>
            <ObjectArt name={trial.name} />
            <b>{trial.name}</b>
            <span>{trial.when}</span>
          </ObjectRow>
          <PlanCode plan={plan} />
          <p>{meaning(plan)}コードです。</p>
          <h2>このコードで動かすと、どうなりそうですか。</h2>
          {guesses.map((guess) => (
            <Button
              variant="secondary"
              key={guess}
              onClick={() =>
                go(round.result, { guesses: [...data.guesses.slice(0, index), guess] })
              }
            >
              {guess}
            </Button>
          ))}
        </>,
      );
    case "result":
    case "result2":
    case "result3": {
      if (!plan || !round) return ask();
      const good = fits(plan, trial);
      const next = rounds[index + 1];
      return scene(
        3,
        <>
          {trial.name}
          {good ? "は" : "が"}
          <br />
          <mark>{good ? "出ませんでした" : "出てしまいました"}</mark>
        </>,
        <>あなたの予想：{data.guesses[index] ?? "分からない"}</>,
        <>
          <h2>コピーの「明日の持ち物」</h2>
          <MemoList items={[...basic, trial]} shown={(item) => shows(plan, item)} />
          {good ? (
            <>
              <p>希望どおりです。{trial.name}を「毎日」に変えたら、どうなるでしょう。</p>
              <Next onClick={() => go(round.everyday)}>「毎日」に変えて試す</Next>
            </>
          ) : (
            <>
              <p>明日は使わない{trial.name}が出ています。コードが見ているのは名前だけです。</p>
              {next && <Next onClick={() => go(next.ask)}>AIに伝える</Next>}
            </>
          )}
        </>,
      );
    }
    case "everyday":
    case "everyday2":
    case "everyday3":
      if (!plan) return ask();
      return scene(
        3,
        <>
          「毎日」なら
          <br />
          <mark>出ました</mark>
        </>,
        <>「今日だけ」なら出ず、「毎日」なら出ます。どちらも希望どおりです。</>,
        <>
          <h2>コピーの「明日の持ち物」</h2>
          <MemoList
            items={[...basic, { ...trial, when: "毎日" }]}
            shown={(item) => shows(plan, item)}
          />
          <Next onClick={() => go("decide")}>使うかどうか決める</Next>
        </>,
      );
    case "copy":
      return scene(
        3,
        <>
          本は
          <br />
          <mark>消えました</mark>
        </>,
        <>鍵と財布は残りました。ほかの持ち物でも、うまくいくでしょうか。</>,
        <>
          <h2>コピーの「明日の持ち物」</h2>
          <MemoList items={basic} shown={(item) => shows(requests[sent[0] ?? "book"].plan, item)} />
          <Next onClick={() => go("predict")}>ハンカチを足して試す</Next>
        </>,
      );
    case "decide":
      return scene(
        4,
        <>
          元のメモに
          <br />
          <mark>使いますか？</mark>
        </>,
        <>「今日だけ」と「毎日」の両方で、希望どおりに動きました。</>,
        <>
          <h2>試したコード</h2>
          <PlanCode plan={adopted ?? "daily"} />
          <p>{meaning(adopted ?? "daily")}コードです。</p>
          <Next onClick={() => go("changes", { used: true })}>元のメモに使う</Next>
          <Button variant="secondary" onClick={() => go("changes", { used: false })}>
            まだ使わない
          </Button>
        </>,
      );
    case "changes":
      return scene(
        4,
        used ? (
          <>
            明日のメモが
            <br />
            <mark>直りました</mark>
          </>
        ) : (
          <>
            元のメモは
            <br />
            <mark>そのままです</mark>
          </>
        ),
        sent.length > 1
          ? "頼む言葉を変えると、AIの書くコードも変わりました。"
          : "最初から「毎日」を伝えたので、一度で希望どおりに動きました。",
        <>
          <h2>明日の持ち物</h2>
          <MemoList
            items={basic}
            {...(used && adopted && { shown: (item) => shows(adopted, item) })}
          />
          <h2>頼み方とコード{sent.length > 1 && "の変化"}</h2>
          {sent.map((id) => (
            <div key={id}>
              <Said request={id} />
              <PlanCode plan={requests[id].plan} />
            </div>
          ))}
          <Next onClick={() => go("lab")}>自分で困る物を探す</Next>
          <Button variant="text" onClick={() => go("end")}>
            第1章を振り返る
          </Button>
        </>,
      );
    case "lab":
      return scene(
        4,
        <>
          困る物を、
          <br className="hidden phone:inline" />
          <mark>自分で探す</mark>
        </>,
        <>
          最初は「本」の名前だけを外すコードにしたコピーです。持ち物を足したり、「毎日」「今日だけ」を変えたりしてみてください。おかしな結果があれば、その「出る」「出ない」を押します。
        </>,
        <Lab done={() => go("own")} />,
      );
    case "own":
      return scene(
        4,
        <>
          本物のAIに
          <br />
          <mark>頼んでみる</mark>
        </>,
        <>今度は、返事が決まっていません。同じ文でも、違うコードが返ることがあります。</>,
        <>
          <Own done={() => go("end")} />
          <Button variant="text" onClick={() => go("end")}>
            第1章を振り返る
          </Button>
        </>,
      );
    case "end":
      return scene(
        4,
        <>
          第1章は
          <br />
          <mark>ここまでです</mark>
        </>,
        sent[0] === "everyday"
          ? "「毎日」を伝えたので、AIは名前に関係なく選ぶコードを書きました。"
          : "本だけで試したときは、名前を見るコードでもうまくいきました。",
        <>
          <h2>次にAIに頼むとき</h2>
          <p>うまくいった例のほかに、結果が変わりそうな物を一つ試してみてください。</p>
          <p>次は、雨の日の持ち物を使って、PCでコピーを作ります。</p>
          <NextChapter id="files" />
        </>,
      );
    case "memo":
      return scene(
        1,
        <>
          返した本がまだ
          <br />
          <mark>メモにあります</mark>
        </>,
        <>図書館で本を返しました。けれど、明日の持ち物メモには本が残っています。</>,
        <>
          <SheetTitle>
            <h2>明日の持ち物</h2>
            <Badge>今のメモ</Badge>
          </SheetTitle>
          <MemoList items={basic} />
          <Next onClick={() => go("ask")}>AIに直してもらう</Next>
        </>,
      );
    default:
      return step satisfies never;
  }
}
