import { useState, type ReactNode } from "react";
import * as v from "valibot";

import { Button } from "@/components/ui/button";

import { Frame, Next } from "../../Frame";
import { Consult } from "../../part1/AskAI";
import { device } from "../../part1/Computer";
import { useChapter } from "../../progress";
import { chapter } from "./chapter";
import {
  Compose,
  CompareWords,
  CopySentence,
  firstLine,
  PcSentence,
  sample,
  WriteWhere,
} from "./Draft";
import { Concern, Conversation, Interview } from "./Interview";
import { PhotoRequest, PhotoTrial } from "./Photos";
import { Reflection } from "./Reflection";
import { ChooseCopy, Inspect, Report, Reproduce, Rules, TakeOut, TwoCopies } from "./Repair";

const state = v.strictObject({
  withPerson: v.boolean(),
  route: device,
  useMine: v.boolean(),
  answer: v.picklist(["sample", "hide", "delete"]),
});
const initial: v.InferOutput<typeof state> = {
  withPerson: false,
  route: "screen",
  useMine: false,
  answer: "sample",
};

export default function RequestLesson() {
  const nav = useChapter(chapter, state, initial);
  const { data, go, step } = nav;
  const [draft, setDraft] = useState("");
  const [revision, setRevision] = useState<string>();
  const computer = data.route !== "screen";
  const recovering =
    (step === "read" || step === "check") && data.useMine && !draft && revision === undefined;
  function scene(stage: number, title: ReactNode, intro: ReactNode, content: ReactNode) {
    return (
      <Frame
        key={recovering ? "missing-draft" : "lesson"}
        nav={{
          ...nav,
          restart: () => {
            setDraft("");
            setRevision(undefined);
            nav.restart();
          },
        }}
        stage={stage}
        title={title}
        intro={intro}
      >
        {content}
      </Frame>
    );
  }
  function edit() {
    if (!draft && !computer) setDraft(firstLine);
    go("compose");
  }
  if (recovering)
    return scene(
      2,
      <>
        もう一度、
        <br />
        <mark>相談の準備。</mark>
      </>,
      <>この教材に書いた文は、章を離れたり読み込み直したりすると消えます。</>,
      <>
        <h2>下書きは保存していません</h2>
        <p>自分の文をもう一度入れるか、例文で続けられます。</p>
        <Next onClick={edit}>もう一度書く</Next>
        <Button variant="secondary" onClick={() => nav.change({ useMine: false })}>
          例文を使う
        </Button>
      </>,
    );
  switch (step) {
    case "start":
      return scene(
        1,
        <>
          「傘も、
          <br />
          <mark>消して</mark>くれる？」
        </>,
        <>友人のユイさんが、持ち物メモを作り始めました。今までとは別の、作りかけのアプリです。</>,
        <Concern done={() => go("interview")} />,
      );
    case "interview":
      return scene(
        1,
        <>
          「消して」って
          <br />
          <mark>どういうこと？</mark>
        </>,
        <>
          ユイさんが指さしたのは「残り」の画面。さっそく直す前に、どんなことを聞いておきたいですか？
        </>,
        <Interview done={(withPerson) => go("dialogue", { withPerson })} />,
      );
    case "dialogue":
      return scene(
        1,
        <>
          メモを使うのは
          <br />
          <mark>どんなとき？</mark>
        </>,
        <>使う人に聞くと、最初の一言だけでは分からなかったことが見えてきます。</>,
        <Conversation done={() => go("where")} />,
      );
    case "where":
      return scene(
        2,
        <>
          話を聞いて、
          <br />
          <mark>自分の言葉</mark>で。
        </>,
        <>
          荷造りの途中は「残り」を見たい。玄関では「全部」を開いて、傘を入れた印を確かめたい。これがユイさんの希望です。
        </>,
        <WriteWhere done={(route) => go("edit", { route })} />,
      );
    case "edit":
      return scene(
        2,
        <>
          相談の文を
          <br />
          <mark>書いてみよう。</mark>
        </>,
        <>
          最初の一文を「下書き」の下にコピーします。今度はファイルの中の文字を選んで、書き直す練習です。
        </>,
        data.route === "screen" ? (
          <CopySentence
            done={() => {
              if (!draft) setDraft(firstLine);
              go("compose");
            }}
          />
        ) : (
          <>
            <PcSentence
              os={data.route}
              done={() => {
                go("compose");
              }}
            />
            <Button variant="text" onClick={() => go("where")}>
              この画面での練習に切り替える
            </Button>
          </>
        ),
      );
    case "compose":
      return scene(
        2,
        <>
          直したいのは
          <br />
          <mark>どんな動き？</mark>
        </>,
        <>荷造りは「残り」、玄関では「全部」。傘の印はどう見せたいですか？</>,
        <Compose
          value={draft}
          setValue={setDraft}
          route={data.route}
          done={(sampleOnly) => {
            setRevision(undefined);
            go("read", { useMine: !sampleOnly });
          }}
        />,
      );
    case "read":
      return scene(
        2,
        <>
          自分の文と
          <br />
          <mark>見比べよう。</mark>
        </>,
        <>「傘も消して」だけで、玄関で見返したい気持ちまで伝わるでしょうか。</>,
        <CompareWords
          value={data.useMine ? draft : ""}
          edit={edit}
          done={(useMine) => {
            setRevision(undefined);
            go("check", { useMine });
          }}
        />,
      );
    case "check":
      return scene(
        2,
        <>
          頼む前に
          <br />
          <mark>ひと呼吸。</mark>
        </>,
        <>
          渡すのは架空の話だけです。PCの書類や人の名前は渡しません。送り先や保存の条件が分からないときは、見本で進めます。
        </>,
        <Consult
          kind="packed"
          draft={revision ?? (data.useMine ? draft : sample)}
          onEdit={(text) => {
            setRevision(text);
            if (data.useMine) setDraft(text);
          }}
          onSample={() => go("problem", { answer: "sample" })}
          onAnswer={(answer) => {
            if (answer === "hide" || answer === "delete") go("problem", { answer });
          }}
        />,
      );
    case "problem":
      return scene(
        3,
        <>
          同じことが
          <br />
          <mark>起きるかな？</mark>
        </>,
        <>まだ直す前です。ユイさんのメモをコピーしました。鍵だけに印が付いています。</>,
        <Reproduce answer={data.answer} done={() => go("trial")} />,
      );
    case "trial":
      return scene(
        3,
        <>
          同じ操作で
          <br />
          <mark>二つの案</mark>を試す。
        </>,
        <>傘に印を付ける直前のコピーを二つ用意しました。「ア」と「イ」で、直し方だけが違います。</>,
        <TwoCopies done={() => go("inspect")} />,
      );
    case "inspect":
      return scene(
        3,
        <>
          これで
          <br />
          <mark>直った？</mark>
        </>,
        <>どちらの案でも、「残り」は財布だけ。ユイさんに「もう大丈夫」と伝えてよいでしょうか。</>,
        <Inspect done={() => go("choose")} />,
      );
    case "choose":
      return scene(
        3,
        <>
          玄関で、
          <br />
          <mark>もう一度。</mark>
        </>,
        <>ユイさんは「全部」を開いて、傘を入れた印を見返したいと言っていました。</>,
        <ChooseCopy done={() => go("rules")} />,
      );
    case "rules":
      return scene(
        3,
        <>
          同じ見た目、
          <br />
          <mark>違う中身。</mark>
        </>,
        <>「残り」から消えたことだけでは、二つの案を見分けられませんでした。</>,
        <Rules answer={data.answer} done={() => go("remove")} />,
      );
    case "remove":
      return scene(
        3,
        <>
          今度は傘を
          <br />
          <mark>取り出したら？</mark>
        </>,
        <>
          「全部」で印を見返せたコピー
          アを使います。荷物を取り出したら、メモはどう動くと助かるでしょう。
        </>,
        <TakeOut done={() => go("report")} />,
      );
    case "report":
      return scene(
        3,
        <>
          ユイさんに
          <br />
          <mark>伝えよう。</mark>
        </>,
        <>
          印を付けたときと、外したとき。確かめたことを伝えます。まだ分からないことがあれば、それも一緒に。
        </>,
        <Report done={() => go("photo")} />,
      );
    case "photo":
      return scene(
        4,
        <>
          別の日、
          <br />
          <mark>写真の相談。</mark>
        </>,
        <>友人が旅行の写真を順に映すアプリで、家族に写真を見せようとしています。</>,
        <PhotoRequest done={() => go("hide")} />,
      );
    case "hide":
    case "removeOne":
      return scene(
        4,
        <>
          写真を1枚、
          <br />
          <mark>消してほしい。</mark>
        </>,
        <>「どうして消したいの？」と聞きました。友人の返事に合わせて、見本の写真で試しましょう。</>,
        <PhotoTrial
          want={step === "hide" ? "hide" : "remove"}
          done={() => go(step === "hide" ? "removeOne" : "end")}
        />,
      );
    case "end":
      return scene(
        4,
        <>
          第3章は
          <br />
          <mark>ここまで。</mark>
        </>,
        <>
          同じ「消して」でも、誰がどんなときに使うかで、残したいものが違いました。次の相談でも、まず何を聞きますか？
        </>,
        <Reflection withPerson={data.withPerson} ai={data.answer !== "sample"} pc={computer} />,
      );
  }
}
