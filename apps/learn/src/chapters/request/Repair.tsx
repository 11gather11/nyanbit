import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";

import { Choices, SheetTitle } from "@/components/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout, CalloutRow } from "@/components/ui/callout";

import { Hint, Next, Notice } from "../../Frame";
import { PackList, ViewSwitch } from "../../part1/Packing";
import { meetsRequest, packedItems, type View } from "../../part1/packingModel";
import { Yui } from "./Interview";

export type Answer = "sample" | "hide" | "delete";
const copies = ["ア", "イ"] as const;
type Copy = (typeof copies)[number];
const approach = { ア: "hide", イ: "delete" } as const;
const reply = {
  hide: "印を付けたら、「残り」から隠して、記録と印は残す。",
  delete: "印を付けたら、傘の記録ごと消す。",
};

export function Reproduce({ answer, done }: { answer: Answer; done: () => void }) {
  const [marked, mark] = useState(false);
  const [view, look] = useState<View>("全部");
  return (
    <>
      <SheetTitle>
        <h2>直す前のコピー</h2>
        <Badge>{answer === "sample" ? "教材の見本" : "AIの返事あり"}</Badge>
      </SheetTitle>
      <p role="status">
        {marked
          ? view === "残り"
            ? "印があるのに傘が残っています。相談と同じことが起きました。"
            : "印が付きました。「残り」を押してください。"
          : view === "全部"
            ? "「傘」の行を押して、入れた印を付けます。"
            : "「全部」に戻って、傘に印を付けます。"}
      </p>
      <ViewSwitch view={view} setView={look} />
      <PackList
        marked={marked}
        view={view}
        rule="broken"
        {...(!marked && view === "全部" ? { toggle: () => mark(true) } : {})}
      />
      {marked && view === "残り" && <Next onClick={done}>二つの案で直してみる</Next>}
      {answer !== "sample" && <Hint title="AIが選んだ決まりを読む">{reply[answer]}</Hint>}
    </>
  );
}

export function TwoCopies({ done }: { done: (guess: string) => void }) {
  const [guess, predict] = useState("");
  const [marked, mark] = useState<Copy[]>([]);
  if (!guess)
    return (
      <>
        <h2>「残り」に何が出てほしい？</h2>
        <p>今から試すのは、鍵と傘に印を付け、財布には付けていないときです。</p>
        {["財布だけ", "財布と傘", "まだ分からない"].map((value) => (
          <Button variant="secondary" key={value} onClick={() => predict(value)}>
            {value}
          </Button>
        ))}
      </>
    );
  return (
    <>
      <h2>両方の傘に印を付ける</h2>
      <p>
        どちらも、鍵だけ入れたところから試します。
        {guess === "まだ分からない" ? (
          "何が残るか、見てみましょう。"
        ) : (
          <>あなたの希望は「{guess}」。</>
        )}
      </p>
      {copies.map((copy) => (
        <div className="copy" key={copy}>
          <h3>コピー {copy}</h3>
          {marked.includes(copy) ? (
            <p role="status">
              <Check aria-hidden size={17} />
              印を付けた後の「残り」{"　"}
              <b>
                {packedItems(approach[copy], true, "残り")
                  .map((entry) => entry.item)
                  .join("・")}
              </b>
            </p>
          ) : (
            <Button variant="secondary" onClick={() => mark([...marked, copy])}>
              {copy}の傘に印を付ける
            </Button>
          )}
        </div>
      ))}
      {marked.length === 2 && <Next onClick={() => done(guess)}>これで直ったと言える？</Next>}
    </>
  );
}

export function Inspect({ done }: { done: () => void }) {
  const [what, choose] = useState<View>();
  return (
    <>
      <h2>もう一か所、見るなら？</h2>
      <Callout variant="success">
        <p>印を付けた後の「残り」</p>
        {copies.map((copy) => (
          <CalloutRow key={copy}>
            コピー {copy}
            <b>財布</b>
          </CalloutRow>
        ))}
      </Callout>
      <p>何を確かめるか、考えてから選びましょう。</p>
      <Button variant="secondary" onClick={() => choose("残り")}>
        「残り」をもう一度見る
      </Button>
      <Button
        variant="secondary"
        onClick={() => {
          choose("全部");
          done();
        }}
      >
        「全部」を開いてみる
      </Button>
      {what === "残り" && (
        <Notice>やっぱり両方とも財布だけでした。ユイさんは玄関でどこを開くのでしょう。</Notice>
      )}
      <Hint title="もう一度ユイさんに聞く">
        <Yui>玄関では「全部」で、傘を入れたか確かめたいな。</Yui>
      </Hint>
    </>
  );
}
function SideBySide({ view, marked }: { view: View; marked: boolean }) {
  return (
    <table>
      <caption>二つの案の「{view}」</caption>
      <thead>
        <tr>
          {copies.map((copy) => (
            <th key={copy}>コピー {copy}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          {copies.map((copy) => (
            <td key={copy}>
              {packedItems(approach[copy], marked, view).map(({ item, packed }) => (
                <span className="marked-item" key={item}>
                  <b>{item}</b>
                  <span className={packed ? "packed" : ""}>{packed ? "✓ 入れた" : "まだ"}</span>
                </span>
              ))}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}

export function ChooseCopy({ done }: { done: () => void }) {
  const [view, look] = useState<View>("全部");
  const [choice, choose] = useState<Copy>();
  return (
    <>
      <h2>どちらをユイさんに見せる？</h2>
      <ViewSwitch view={view} setView={look} />
      <SideBySide view={view} marked />
      <Choices>
        {copies.map((copy) => (
          <Button
            variant="secondary"
            key={copy}
            aria-pressed={choice === copy}
            onClick={() => choose(copy)}
          >
            コピー {copy}
          </Button>
        ))}
      </Choices>
      {choice &&
        (meetsRequest(approach[choice]) ? (
          <>
            <Notice good>
              アには傘も「入れた」の印も残っています。理由を一言、声に出してみましょう。
            </Notice>
            <Next onClick={done}>二つの決まりを読む</Next>
          </>
        ) : (
          <Notice>イの「全部」には傘の記録がありません。玄関で、入れたか見返せそうですか？</Notice>
        ))}
    </>
  );
}

export function Rules({ answer, done }: { answer: Answer; done: () => void }) {
  return (
    <>
      <h2>「消す」には二つの意味</h2>
      {copies.map((copy) => (
        <Callout variant="success" key={copy}>
          <b>コピー {copy}</b>　{reply[approach[copy]]}
        </Callout>
      ))}
      <p>
        {answer === "sample"
          ? "「傘も消して」という一言を、教材ではこの二通りに受け取りました。"
          : "今回、AIが選んだのは" + (answer === "hide" ? "ア" : "イ") + "の決まりです。"}
        ユイさんが望んでいるのは、記録を残すアの方です。
      </p>
      <Next onClick={done}>取り出したときも試す</Next>
    </>
  );
}

export function TakeOut({ done }: { done: () => void }) {
  const [mark, set] = useState(true);
  const [view, look] = useState<View>("全部");
  const [guess, choose] = useState<string>();
  return (
    <>
      {!guess ? (
        <>
          <Yui>ごめん、傘がぬれてたから、いったん出したよ。また入れ忘れそう。</Yui>
          <h2>印を外したら「残り」は？</h2>
          {["財布だけ", "財布と傘", "まだ分からない"].map((value) => (
            <Button variant="secondary" key={value} onClick={() => choose(value)}>
              {value}
            </Button>
          ))}
        </>
      ) : (
        <>
          <h2>コピー アをもう一度試す</h2>
          <p role="status">
            {mark
              ? "「全部」で傘を押し、印を外してください。"
              : view === "全部"
                ? "印が外れました。「残り」を押して確かめます。"
                : "傘が「残り」に戻りました。予想は「" + guess + "」でした。"}
          </p>
          <ViewSwitch view={view} setView={look} />
          <PackList
            rule="hide"
            view={view}
            marked={mark}
            {...(mark && view === "全部" ? { toggle: () => set(false) } : {})}
          />
          {!mark && view === "残り" && (
            <Button onClick={done}>
              ユイさんに伝える
              <ArrowRight aria-hidden size={20} />
            </Button>
          )}
        </>
      )}
    </>
  );
}

export function Report({ done }: { done: () => void }) {
  const [read, show] = useState(false);
  return (
    <>
      <h2>何を試して、どうなった？</h2>
      <p>自分の言葉で一言、伝える練習をしましょう。声に出すか、紙に書いてみてください。</p>
      {read ? (
        <>
          <div className="message">
            <b>伝え方の一例</b>
            <p>
              傘に印を付けたら「残り」から消えたよ。「全部」で印を見返せたし、印を外すと「残り」に戻ったよ。試したのは練習用のコピーだよ。
            </p>
          </div>
          <Next onClick={done}>別の相談で試す</Next>
        </>
      ) : (
        <Button onClick={() => show(true)}>伝え方の例を見る</Button>
      )}
      <Hint title="できないところがあったら">
        できたことと、止まったところを一つずつ伝えれば、助けを頼めます。「相談は開けました。文を選ぶと次の行まで色が付きます。一文だけ選ぶところを見せてもらえますか？」
      </Hint>
    </>
  );
}
