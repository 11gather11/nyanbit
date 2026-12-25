import { Laptop, Monitor, PanelsTopLeft } from "lucide-react";
import type { ReactNode } from "react";
import * as v from "valibot";

import { Answer } from "@/components/answer";
import { Choices } from "@/components/sheet";
import { Button } from "@/components/ui/button";

import settings from "../../../../../docs/curriculum/part-2/nyanbit-memo/package.json?raw";
import { Frame, Hint, Next } from "../../Frame";
import { device } from "../../part1/Computer";
import { useChapter } from "../../progress";
import { chapter } from "./chapter";
import { headings, newDesk, operate } from "./desk";
import { next, OnComputer } from "./OnComputer";
import { Screen } from "./Screen";

const state = v.strictObject({ os: device, heading: v.picklist(headings) });
const initial: v.InferOutput<typeof state> = { os: "screen", heading: "明日のかばん" };

const script = '"dev": "node server.js"';
const [before = "", after = ""] = settings.trim().split(script);

const isForComputer = (step: string) => ["tools", "receive", "open"].includes(step);

export default function Run() {
  const nav = useChapter(chapter, state, initial);
  const { go, data } = nav;
  const { os, heading } = data;
  const onScreen = os === "screen";
  // 画面で練習する人には、PCだけの手順がない。前の記録をたどって来たら、練習する場所を選び直してもらう
  const step = onScreen && isForComputer(nav.step) ? "start" : nav.step;

  const running = operate(newDesk(), { type: "run" });
  const opened = operate(running, { type: "load" });
  const saved = { ...opened, draft: heading, file: heading };
  const reloaded = operate(saved, { type: "load" });
  const stopped = operate(reloaded, { type: "stop" });

  function scene(stage: number, title: ReactNode, intro: ReactNode, content: ReactNode) {
    return (
      <Frame
        nav={nav}
        stage={stage}
        title={title}
        intro={intro}
        pictureOnPhone={step === "start" || step === "end"}
      >
        {content}
        {!onScreen && step !== "start" && step !== "end" && (
          <Hint title="PCの操作に困ったら">
            <Button
              variant="text"
              onClick={() =>
                stage === 1 ? go("script", { os: "screen" }) : nav.change({ os: "screen" })
              }
            >
              PCの作業を休んで、画面の中で練習する
            </Button>
          </Hint>
        )}
      </Frame>
    );
  }

  switch (step) {
    case "start":
      return scene(
        1,
        <>
          メモのアプリを
          <br />
          <mark>自分のPCで動かす</mark>
        </>,
        <>
          第1章で直したメモは、このサイトの中で動いていました。今度はアプリのファイルを受け取り、自分のPCで動かします。
        </>,
        <>
          <h2>どこで練習しますか？</h2>
          <Choices>
            <Button variant="secondary" onClick={() => go("tools", { os: "Windows" })}>
              <Monitor aria-hidden size={20} />
              Windows
            </Button>
            <Button variant="secondary" onClick={() => go("tools", { os: "Mac" })}>
              <Laptop aria-hidden size={20} />
              Mac
            </Button>
          </Choices>
          <Button onClick={() => go("script", { os: "screen" })}>
            <PanelsTopLeft aria-hidden size={20} />
            この画面で練習する
          </Button>
          <small>
            スマホの人や、PCに新しいアプリを入れられない人は、画面の中で同じことを試せます。
          </small>
        </>,
      );
    case "tools":
      return scene(
        1,
        <>
          二つの道具を
          <br />
          <mark>用意する</mark>
        </>,
        <>アプリのファイルを読み書きする道具と、アプリを動かす道具です。どちらも無料で使えます。</>,
        <>
          <h2>PCに入っていますか？</h2>
          <p>
            <strong>VS Code</strong>は、コードを読んだり書いたりするアプリです。
            <a href="https://code.visualstudio.com/" target="_blank" rel="noreferrer">
              VS Codeの公式サイト（別タブ）
            </a>
          </p>
          <p>
            <strong>Node.js</strong>
            は、JavaScriptで書いたアプリをPCで動かす道具です。「LTS」と書かれた版を選びます。
            <a href="https://nodejs.org/ja/download" target="_blank" rel="noreferrer">
              Node.jsの公式サイト（別タブ）
            </a>
          </p>
          <p>会社や学校のPCなら、入れてもよいか管理している人に先に聞いてください。</p>
          <Next onClick={() => go("receive")}>二つとも用意できた</Next>
        </>,
      );
    case "receive":
      return scene(
        1,
        <>
          アプリのファイルを
          <br />
          <mark>受け取る</mark>
        </>,
        <>第2章と同じように、ZIPで受け取って中身を取り出します。</>,
        !onScreen && <OnComputer step="receive" os={os} done={() => go(next[step])} />,
      );
    case "open":
      return scene(
        1,
        <>
          フォルダを
          <br />
          <mark>VS Codeで開く</mark>
        </>,
        <>ファイルを一つずつではなく、アプリのフォルダを丸ごと開きます。</>,
        !onScreen && <OnComputer step="open" os={os} done={() => go(next[step])} />,
      );
    case "script":
      return scene(
        2,
        <>
          動かし方は
          <br />
          <mark>ファイルにある</mark>
        </>,
        <>
          <strong>package.json</strong>は、アプリの名前や動かし方を書いておくファイルです。
        </>,
        <>
          <h2>黄色いところを読む</h2>
          <pre className="code">
            {before}
            <mark>{script}</mark>
            {after}
          </pre>
          <p>
            「dev」という名前で頼むと、「node server.js」を実行する、という意味です。node は Node.js
            のことです。
          </p>
          <h2>「dev」で動き出すのは、どのファイルですか？</h2>
          <Answer
            answers={{
              "server.js": null,
              "index.html":
                "index.html は、ブラウザに出す画面のファイルです。黄色いところの右側をもう一度見てください。",
              "package.json":
                "package.json には、動かし方が書いてあります。動き出すファイルの名前は、黄色いところの右側です。",
            }}
            explain="そうです。server.js は、ブラウザに頼まれた画面を渡すプログラムです。このような役目を「サーバー」と呼びます。"
            action="サーバーを動かす"
            done={() => go("run")}
          />
        </>,
      );
    case "run":
      return scene(
        2,
        <>
          サーバーを
          <br />
          <mark>動かす</mark>
        </>,
        <>
          <strong>ターミナル</strong>は、PCへの命令を文字で打つ場所です。
        </>,
        onScreen ? (
          <Screen from={newDesk()} tools={["terminal"]} goal={(desk) => desk.running}>
            {() => (
              <>
                <p>サーバーが動き出し、メモを開くためのURLが出ました。</p>
                <Next onClick={() => go("browse")}>URLを開いてみる</Next>
              </>
            )}
          </Screen>
        ) : (
          <OnComputer step="run" os={os} done={() => go(next[step])} />
        ),
      );
    case "browse":
      return scene(
        2,
        <>
          ブラウザで
          <br />
          <mark>メモを開く</mark>
        </>,
        <>URLの localhost は「このPC自身」、3000 はこのアプリの受付の番号です。</>,
        onScreen ? (
          <Screen
            from={running}
            tools={["terminal", "browser"]}
            goal={(desk) => desk.tab === "明日の持ち物"}
          >
            {() => (
              <>
                <p>第1章のメモが開きました。鍵と財布だけが出て、「今日だけ」の本は出ていません。</p>
                <Next onClick={() => go("address")}>このURLについて考える</Next>
              </>
            )}
          </Screen>
        ) : (
          <OnComputer step="browse" os={os} done={() => go(next[step])} />
        ),
      );
    case "address":
      return scene(
        2,
        <>
          友人のスマホでも
          <br />
          <mark>開けますか？</mark>
        </>,
        <>自分のPCで動いたので、友人にも見せたくなりました。</>,
        <>
          <h2>http://localhost:3000 を友人に送ると、どうなりますか？</h2>
          <Answer
            answers={{
              友人のスマホでも同じメモが開く:
                "localhost は「この機械自身」という意味です。友人のスマホで開くと、どの機械を探しに行くでしょうか。",
              友人のスマホでは開けない: null,
            }}
            explain="そうです。友人のスマホは、スマホ自身の中を探します。このメモは、今は自分のPCの中だけで動いています。"
            action="見出しを変えてみる"
            done={() => go("edit")}
          />
        </>,
      );
    case "edit":
      return scene(
        3,
        <>
          見出しの文字を
          <br />
          <mark>書き換える</mark>
        </>,
        <>
          <strong>index.html</strong>
          は、画面に何を出すかを書いたファイルです。「h1」に挟まれた文字が見出しになります。
        </>,
        onScreen ? (
          <Screen
            from={opened}
            tools={["editor", "page"]}
            goal={(desk) => desk.file !== "明日の持ち物"}
          >
            {(desk) => (
              <Next onClick={() => go("saved", { heading: desk.file })}>保存した。画面を見る</Next>
            )}
          </Screen>
        ) : (
          <OnComputer step="edit" os={os} done={() => go(next[step])} />
        ),
      );
    case "saved":
      return scene(
        3,
        <>
          保存した後の
          <br />
          <mark>画面を見る</mark>
        </>,
        <>
          {onScreen
            ? "ファイルは保存しました。ブラウザの見出しは、まだ「明日の持ち物」のままです。"
            : "ブラウザに戻って、見出しを見てください。まだ何も押さないでください。"}
        </>,
        <>
          <h2>変えた見出しを出すには、どうしますか？</h2>
          <Answer
            answers={{
              もう一度保存する:
                "ファイルはもう新しくなっています。ブラウザには、変える前に受け取った画面が出ています。",
              ブラウザで再読み込みする: null,
              第1章からやり直す:
                "書き換えた内容は残っています。ブラウザに新しい画面を受け取ってもらう方法を選んでください。",
            }}
            explain="そうです。再読み込みすると、ブラウザがサーバーに画面を頼み直します。"
            action="再読み込みする"
            done={() => go("reload")}
          />
        </>,
      );
    case "reload":
      return scene(
        3,
        <>
          変えた見出しを
          <br />
          <mark>画面に出す</mark>
        </>,
        <>ブラウザがもう一度頼むと、サーバーは保存したファイルを読み直して渡します。</>,
        onScreen ? (
          <Screen from={saved} tools={["browser"]} goal={(desk) => desk.tab === heading}>
            {() => (
              <>
                <p>「{heading}」に変わりました。自分で書き換えたアプリが動いています。</p>
                <Next onClick={() => go("stop")}>サーバーを止める</Next>
              </>
            )}
          </Screen>
        ) : (
          <OnComputer step="reload" os={os} done={() => go(next[step])} />
        ),
      );
    case "stop":
      return scene(
        4,
        <>
          サーバーを
          <br />
          <mark>止める</mark>
        </>,
        <>使い終わったら止めます。止め方を知っていれば、いつでもやり直せます。</>,
        onScreen ? (
          <Screen from={reloaded} tools={["terminal", "page"]} goal={(desk) => !desk.running}>
            {() => <Next onClick={() => go("stale")}>ブラウザの画面を見る</Next>}
          </Screen>
        ) : (
          <OnComputer step="stop" os={os} done={() => go(next[step])} />
        ),
      );
    case "stale":
      return scene(
        4,
        <>
          止めたのに
          <br />
          <mark>まだ見えています</mark>
        </>,
        <>サーバーを止めても、ブラウザにはメモの画面が残っています。</>,
        <>
          <h2>サーバーが動いているかは、何をすれば分かりますか？</h2>
          <Answer
            answers={{
              画面が見えるので動いている:
                "見えているのは、止める前に受け取った画面です。今もサーバーから届くか、確かめる方法はありますか。",
              再読み込みして確かめる: null,
            }}
            explain={
              onScreen
                ? "そうです。頼み直すと「アクセスできません」と出ます。見えていることと、動いていることは別です。"
                : "そうです。実際に再読み込みしてください。「アクセスできません」などと出ます。見えていることと、動いていることは別です。"
            }
            action="もう一度動かす"
            done={() => go("again")}
          />
        </>,
      );
    case "again":
      return scene(
        4,
        <>
          もう一度
          <br />
          <mark>動かして確かめる</mark>
        </>,
        <>書き換えた見出しは、どうなっているでしょうか。</>,
        onScreen ? (
          <Screen
            from={operate(stopped, { type: "load" })}
            tools={["terminal", "browser"]}
            goal={(desk) => desk.running && desk.tab === heading}
          >
            {() => (
              <>
                <p>
                  「{heading}」のままです。サーバーを止めても、保存したファイルは残っていました。
                </p>
                <Next onClick={() => go("end")}>第4章を振り返る</Next>
              </>
            )}
          </Screen>
        ) : (
          <OnComputer step="again" os={os} done={() => go(next[step])} />
        ),
      );
    case "end":
      return scene(
        4,
        <>
          第4章は
          <br />
          <mark>ここまでです</mark>
        </>,
        onScreen
          ? "画面の中のPCで、アプリを動かし、見出しを変え、止めるところまで試しました。"
          : "自分のPCでアプリを動かし、見出しを変え、止めるところまで試しました。",
        <>
          <h2>動かないときに見る順番</h2>
          <ol>
            <li>ターミナルで、サーバーが動いているか。</li>
            <li>VS Codeで、変えたファイルを保存したか。</li>
            <li>ブラウザで、再読み込みしたか。</li>
          </ol>
          <p>
            次の第5章では、どこを変えたかを見つけて元に戻します。今は準備中です。
            {!onScreen && "サーバーは、使い終わったら止めておきましょう。"}
          </p>
          {onScreen && (
            <Button variant="secondary" onClick={() => go("start")}>
              自分のPCでも試す
            </Button>
          )}
        </>,
      );
    default:
      return step satisfies never;
  }
}
