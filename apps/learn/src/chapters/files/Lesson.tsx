import type { ReactNode } from "react";
import { useState } from "react";
import * as v from "valibot";

import { SheetTitle } from "@/components/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { Frame, Hint, Next, NextChapter, Notice } from "../../Frame";
import { device, PcGuide, SelectDevice, type PcStep } from "../../part1/Computer";
import { CopyPractice, OpenBoth, TypePractice, original } from "../../part1/Kit";
import { FirstLook, PackingTest } from "../../part1/Packing";
import { useChapter } from "../../progress";
import { chapter, pcSteps } from "./chapter";
import { TabPractice } from "./Tabs";

const guesses = ["財布", "財布と傘", "まだ分からない"] as const;
const state = v.strictObject({
  os: device,
  stored: v.picklist(["傘", "青い傘"]),
  guess: v.picklist(guesses),
});
const initial: v.InferOutput<typeof state> = {
  os: "screen",
  stored: "傘",
  guess: "まだ分からない",
};

function Answer({
  answers,
  explain,
  action,
  done,
}: {
  answers: Record<string, string | null>;
  explain: ReactNode;
  action: string;
  done: () => void;
}) {
  const [picked, select] = useState<string>();
  const feedback = picked && answers[picked];
  return (
    <>
      {Object.keys(answers).map((name) => (
        <Button
          variant="secondary"
          key={name}
          aria-pressed={picked === name}
          onClick={() => select(name)}
        >
          {name}
        </Button>
      ))}
      {feedback === null ? (
        <>
          <Notice good>{explain}</Notice>
          <Next onClick={done}>{action}</Next>
        </>
      ) : (
        feedback && <Notice>{feedback}</Notice>
      )}
    </>
  );
}

const pc: Record<PcStep, [string, string]> = {
  receive: [
    "練習用の書類を用意する",
    "書類をまとめておく入れ物をフォルダといいます。今回は「見本」と「練習」の二つを使います。",
  ],
  unpack: [
    "届いた書類を探す",
    "教材は開いたままで大丈夫です。画面の端の絵から、別のアプリに移れます。",
  ],
  find: [
    "中身を取り出す",
    "書類一つひとつをファイルといいます。まとめて届いた中身を取り出します。",
  ],
  copy: ["元の書類をコピーする", "「見本」にある持ち物をコピーします。まだ文字は変えません。"],
  paste: ["「練習」に貼り付ける", "コピーした書類は別のフォルダに置きます。"],
  open: [
    "コピーした書類を開く",
    "二つの「持ち物」は別のファイルです。「練習」の方を開くように気を付けてください。",
  ],
  type: ["傘に色を書き足す", "「練習」のコピーだけに、傘の色を書き足します。"],
  undo: [
    "入力を取り消してみる",
    "直前の操作を取り消す練習です。元の書類を残しているので、何度でも試せます。",
  ],
  save: ["書類を保存して閉じる", "入力した文字が残るように、保存してから書類を閉じます。"],
  check: [
    "二つの書類を見比べる",
    "教材からはPCの中の書類が見えません。自分で開き直して確かめます。",
  ],
};

export default function Files() {
  const nav = useChapter(chapter, state, initial);
  const { go, step, data } = nav;
  const simulated = data.os === "screen";
  function scene(stage: number, title: ReactNode, intro: ReactNode, content: ReactNode) {
    return (
      <Frame nav={nav} stage={stage} title={title} intro={intro}>
        {content}
      </Frame>
    );
  }
  switch (step) {
    case "start":
      return scene(
        1,
        <>
          雨の日の
          <br />
          <mark>持ち物を見る</mark>
        </>,
        <>
          鍵はかばんに入れて印を付けました。
          <br />
          赤い傘と青い傘があり、今日は青い傘を持っていきます。
        </>,
        <FirstLook done={() => go("device")} />,
      );
    case "device":
      return scene(
        1,
        <>
          書類のコピーを
          <br />
          <mark>作ってみる</mark>
        </>,
        <>
          メモとは別に、持ち物の名前を書いた書類があります。元の「傘」は残し、コピーにだけ「青い」と書き足します。
        </>,
        <>
          <SelectDevice
            select={(os) => go(os === "screen" ? "folders" : "receive", { os, stored: "傘" })}
          />
          <Hint title="OSって何？">
            WindowsやmacOSなど、PCの動作を支える基本の仕組みです。ファイルを探すアプリやキーの名前も少しずつ違います。
          </Hint>
        </>,
      );
    case "folders":
      return scene(
        2,
        <>
          書類を探して
          <br />
          <mark>コピーする</mark>
        </>,
        <>
          書類一つずつを<strong>ファイル</strong>、まとめる入れ物を<strong>フォルダ</strong>
          といいます。フォルダは1回押すと開き、ファイルは1回押すと選べます。
        </>,
        <CopyPractice done={() => go("editor", { stored: "傘" })} />,
      );
    case "editor":
      return scene(
        3,
        <>
          コピーの傘を
          <br />
          <mark>青い傘にする</mark>
        </>,
        <>
          「練習」の方を直します。
          <br />
          この画面で、文字の入力と取り消しを試せます。
        </>,
        <TypePractice
          done={(text) => go("again", { stored: v.parse(state.entries.stored, text) })}
        />,
      );
    case "again":
      return scene(
        3,
        <>
          開き直して
          <br />
          <mark>確かめる</mark>
        </>,
        <>
          「見本」と「練習」に、同じ名前のファイルがあります。書いた文字が残っているか、開き直して確かめます。
        </>,
        <OpenBoth
          copy={original.map((line) => (line === "傘" ? data.stored : line))}
          done={() => go("paths")}
        />,
      );
    case "paths":
      return scene(
        3,
        <>
          青い傘は
          <br />
          <mark>どちらですか？</mark>
        </>,
        <>
          フォルダをたどってファイルの場所を表すのが<strong>パス</strong>
          です。場所が違えば、同じ名前でも別々の書類を置けます。
        </>,
        <>
          <SheetTitle>
            <h2>「青い傘」があったのは？</h2>
            <Badge>{simulated ? "画面で練習" : "PCを見て答える"}</Badge>
          </SheetTitle>
          <Answer
            answers={{
              "見本 / 持ち物.txt": "元のファイルは残します。開いた場所を確かめてください。",
              "練習 / 持ち物.txt": null,
              "両方、またはどちらにもない":
                "上書きせず、二つのフォルダ名を確認します。うまくいかなければ、新しい場所でコピーからやり直せます。",
            }}
            explain="見本は「傘」、練習は「青い傘」になっています。"
            action="ファイルの中身を考える"
            done={() => go("names")}
          />
          <Button variant="text" onClick={() => go(simulated ? "again" : "check")}>
            ファイルを見直す
          </Button>
          <Hint title="もう一度やってみる">
            前のファイルは残したまま、別の場所に作り直せます。
            <Button variant="text" onClick={() => go("device")}>
              練習方法を選び直す
            </Button>
          </Hint>
        </>,
      );
    case "names":
      return scene(
        3,
        <>
          鍵を入れたか
          <br />
          <mark>分かりますか？</mark>
        </>,
        <>
          「練習」のコピーに書いたのは名前だけです。これを見て、鍵がかばんにあるか分かるでしょうか。
        </>,
        <>
          <h2>持ち物.txt</h2>
          <div className="file-text">
            鍵<br />
            財布
            <br />
            青い傘
          </div>
          <Answer
            answers={{
              入れたと分かる: "ここにあるのは名前だけです。「入れた」の印はありますか？",
              これだけでは分からない: null,
            }}
            explain="名前は写しましたが、入れた印は書いていません。元のメモを見に行きます。"
            action="持ち物メモに戻る"
            done={() => go("tabs")}
          />
        </>,
      );
    case "tabs":
      return scene(
        4,
        <>
          メモのページを
          <br />
          <mark>開いてみる</mark>
        </>,
        <>
          Webページを見るアプリを<strong>ブラウザ</strong>
          といいます。一つの窓で、いくつものページを開けます。
        </>,
        <TabPractice done={() => go("guess")} />,
      );
    case "guess":
      return scene(
        4,
        <>
          傘を入れると
          <br />
          <mark>どれが残る？</mark>
        </>,
        <>鍵はすでに入れて印を付けてあり、財布はまだです。次に、メモで傘に印を付けます。</>,
        <>
          <h2>「残り」に残る物を予想する</h2>
          <p>傘にも印を付けたら、「残り」に何が出ますか？</p>
          {guesses.map((name) => (
            <Button variant="secondary" key={name} onClick={() => go("mark", { guess: name })}>
              {name}
            </Button>
          ))}
        </>,
      );
    case "mark":
      return scene(
        4,
        <>
          傘に印を
          <br />
          <mark>付けてみる</mark>
        </>,
        <>
          「残り」には印がない品だけが出ます。「全部」には印を付けた品も出ます。
          <br />
          あなたの予想：{data.guess}
        </>,
        <PackingTest done={() => go("address")} />,
      );
    case "address":
      return scene(
        4,
        <>
          直した書類は
          <br />
          <mark>どこですか？</mark>
        </>,
        <>メモの品名は「傘」のままでした。ファイルに書いた色は、そのままではメモに移りません。</>,
        <>
          <h2>直したファイルの場所を選ぶ</h2>
          <Answer
            answers={{
              "https://memo.example/": "これはWebページのURLです。練習用に作った架空の住所です。",
              "練習 / 持ち物.txt": null,
            }}
            explain="「練習」フォルダのファイルです。WebページのURLと見分けられました。"
            action="別の端末で開く場合を見る"
            done={() => go("sync")}
          />
          <Hint title="ブラウザでファイルを開いたら？">
            自分のPCのファイルもブラウザで開けます。そのとき、上のURLは file:
            で始まることがあります。
          </Hint>
        </>,
      );
    case "sync":
      return scene(
        4,
        <>
          PCとスマホで
          <br />
          <mark>同じ書類を見る</mark>
        </>,
        <>
          ネットの先に書類を置けるサービスを<strong>クラウド</strong>
          といいます。同じファイルへの変更が、ほかの端末にも届くことを<strong>同期</strong>
          と呼びます。
        </>,
        <>
          <h2>元の「傘」を残す方法を選ぶ</h2>
          <Answer
            answers={{
              同じファイルを同期する:
                "同期すると、PCに書いた「青い」がスマホにも届きます。同じ書類だからです。",
              別のコピーを作って直す: null,
            }}
            explain="別のファイルなら、コピーに色を足しても、元の書類の「傘」はそのままです。"
            action="第2章を振り返る"
            done={() => go("end")}
          />
        </>,
      );
    case "end":
      return scene(
        4,
        <>
          第2章は
          <br />
          <mark>ここまでです</mark>
        </>,
        <>
          同じ名前でも、どこから開いたかで中身が違いました。次は、人から聞いた話を依頼の文にします。
        </>,
        <>
          <h2>{simulated ? "教材の画面で練習しました" : "PCの操作を振り返る"}</h2>
          <p>
            {simulated
              ? "PCでの操作はこれからです。PCを使える日に、同じ手順を試してください。"
              : "「見本」と「練習」をPCで開き直し、コピーだけに「青い」とあれば完了です。"}
          </p>
          <p>
            次の章で使うのは「練習」フォルダの<strong>相談.txt</strong>
            です。画面だけでも続けられます。
          </p>
          <NextChapter id="request" />
          <Button variant="secondary" onClick={() => go("device")}>
            練習方法を選び直す
          </Button>
        </>,
      );
    case "receive":
    case "unpack":
    case "find":
    case "copy":
    case "paste":
    case "open":
    case "type":
    case "undo":
    case "save":
    case "check": {
      const [title, intro] = pc[step];
      return scene(
        pcSteps.indexOf(step) < 5 ? 2 : 3,
        title,
        intro,
        <PcGuide
          os={data.os === "Mac" ? "Mac" : "Windows"}
          step={step}
          go={go}
          finished={() => go("paths")}
          alternative={() => go("device")}
        />,
      );
    }
  }
}
