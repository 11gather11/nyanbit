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
    "練習の道具を用意する。",
    "書類をまとめておく入れ物をフォルダといいます。今回は「見本」と「練習」の二つを使います。",
  ],
  unpack: [
    "書類はどこに届いた？",
    "教材は開いたままで大丈夫です。画面の端に並ぶ絵から、別のアプリに移れます。",
  ],
  find: [
    "中身を取り出そう。",
    "書類一つひとつがファイルです。まず、まとめて届いたファイルを使えるようにします。",
  ],
  copy: ["元の書類を残そう。", "「見本」にある持ち物の一覧をコピーします。まだ文字は変えません。"],
  paste: ["置き場所を選ぼう。", "コピーした書類は、「見本」とは別のフォルダに置きます。"],
  open: [
    "同じ名前、違う場所。",
    "二つの「持ち物」は、それぞれ別のファイルです。どちらを開くかに気を付けましょう。",
  ],
  type: ["今日は青い傘。", "玄関で迷わないように、「練習」のコピーにだけ色を書き足します。"],
  undo: [
    "間違えても戻せます。",
    "直前の操作を取り消す練習です。元の書類を残してあるので、何度でも試せます。",
  ],
  save: [
    "次に開いたときも。",
    "入力した文字がちゃんと残るか、保存してから書類を閉じてみましょう。",
  ],
  check: [
    "色が付いたのはどっち？",
    "ここは自分の手で確かめるところ。教材からは、PCの中の書類は見えません。",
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
          雨の朝、
          <br />
          <mark>傘はどっち？</mark>
        </>,
        <>
          鍵はかばんに入れて印を付けました。
          <br />
          玄関には赤い傘と青い傘。今日は青い傘を持っていきます。
        </>,
        <FirstLook done={() => go("device")} />,
      );
    case "device":
      return scene(
        1,
        <>
          自分の手で
          <br />
          <mark>コピーを作る。</mark>
        </>,
        <>
          メモとは別に、持ち物の名前を書いた書類があります。元の「傘」は残して、コピーにだけ「青い」を足しましょう。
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
          <mark>コピー。</mark>
        </>,
        <>
          一つずつの書類を<strong>ファイル</strong>、まとめておく入れ物を<strong>フォルダ</strong>
          といいます。ここではフォルダは1回押すと開き、ファイルは1回押すと選べます。
        </>,
        <CopyPractice done={() => go("editor", { stored: "傘" })} />,
      );
    case "editor":
      return scene(
        3,
        <>
          「傘」を
          <br />
          <mark>「青い傘」</mark>に。
        </>,
        <>
          「練習」に置いた方を直します。
          <br />
          この教材の中で、文字の入力と取り消しを試せます。
        </>,
        <TypePractice
          done={(text) => go("again", { stored: v.parse(state.entries.stored, text) })}
        />,
      );
    case "again":
      return scene(
        3,
        <>
          閉じた後も
          <br />
          <mark>残っている？</mark>
        </>,
        <>
          「見本」と「練習」の中に、同じ名前のファイルがあります。書いた中身が残ったか、開き直して確かめましょう。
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
          <mark>どこにあった？</mark>
        </>,
        <>
          フォルダをたどってファイルの場所を表すのが<strong>パス</strong>
          です。場所が違えば、同じ名前でも別々の書類を置けます。
        </>,
        <>
          <SheetTitle>
            <h2>「青い」が付いていたのは？</h2>
            <Badge>{simulated ? "画面で練習" : "PCを見て答える"}</Badge>
          </SheetTitle>
          <Answer
            answers={{
              "見本 / 持ち物.txt":
                "元のファイルは残したいですね。開いた場所をもう一度確かめましょう。",
              "練習 / 持ち物.txt": null,
              "両方、またはどちらにもない":
                "上書きせず、二つのフォルダ名を確認します。うまくいかなければ、新しい場所でコピーからやり直せます。",
            }}
            explain="見本は「傘」、練習は「青い傘」。目指していた結果です。"
            action="ファイルの中身を考える"
            done={() => go("names")}
          />
          <Button variant="text" onClick={() => go(simulated ? "again" : "check")}>
            ファイルを見直す
          </Button>
          <Hint title="もう一度やってみる">
            前のファイルはそのままで、別の場所に作りましょう。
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
          鍵はもう
          <br />
          <mark>入れたっけ？</mark>
        </>,
        <>
          「練習」のコピーに書いたのは品名です。この文字だけを見て、鍵がかばんの中にあるか分かるでしょうか。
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
              入れたと分かる: "ここにあるのは名前だけ。「入れた」を示す印はありますか？",
              これだけでは分からない: null,
            }}
            explain="名前は写しましたが、入れた印は写していません。元のメモを見に行きましょう。"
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
          今度は傘を
          <br />
          <mark>入れました。</mark>
        </>,
        <>鍵はもう入れて、印を付けてあります。財布はまだ。次に、持ち物メモで傘に印を付けます。</>,
        <>
          <h2>「残り」に出る物を予想</h2>
          <p>傘にも印を付けたら、何が「残り」に出るでしょうか。</p>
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
          消えた傘を
          <br />
          <mark>探そう。</mark>
        </>,
        <>
          「残り」は印がない品だけ。「全部」には、印を付けた品も出ます。
          <br />
          あなたの予想は「{data.guess}」でした。
        </>,
        <PackingTest done={() => go("address")} />,
      );
    case "address":
      return scene(
        4,
        <>
          「青い」は
          <br />
          <mark>どこに？</mark>
        </>,
        <>メモの品名は「傘」のままでした。ファイルに書いた色は、そのままではメモに移りません。</>,
        <>
          <h2>直したファイルの場所は？</h2>
          <Answer
            answers={{
              "https://memo.example/": "これはWebページのURLです。練習用に作った架空の住所です。",
              "練習 / 持ち物.txt": null,
            }}
            explain="「練習」というフォルダの中のファイルです。WebページのURLと見分けられました。"
            action="別の端末でも見えたら？"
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
          PCにも
          <br />
          <mark>スマホ</mark>にも。
        </>,
        <>
          ネットの先に書類を置けるサービスを<strong>クラウド</strong>
          といいます。同じファイルへの変更が、ほかの端末にも届くことを<strong>同期</strong>
          と呼びます。
        </>,
        <>
          <h2>元の「傘」を残したいときは？</h2>
          <Answer
            answers={{
              同じファイルを同期する:
                "同期すると、PCに書いた「青い」がスマホにも届きます。同じ書類を見ているからです。",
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
          第2章
          <br />
          <mark>ここでひと休み。</mark>
        </>,
        <>
          同じ名前でも、どこから開いたかで中身が違いました。次は、人から聞いた話を依頼の文にします。
        </>,
        <>
          <h2>{simulated ? "教材の画面で練習しました" : "PCの操作を振り返る"}</h2>
          <p>
            {simulated
              ? "PCのファイル操作は、まだこれからです。PCを使える日に、同じことを試してみましょう。"
              : "「見本」と「練習」を自分のPCで開き直し、コピーの方だけに「青い」と出ていたら、今回の用事は完了です。"}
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
