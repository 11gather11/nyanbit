import { Download } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

import { Hint, Next } from "../../Frame";
import { Shortcut, type Device } from "../../part1/Computer";
import { MemoList } from "../tomorrow/Code";
import { basic, shows } from "../tomorrow/model";

export const next = {
  receive: "open",
  open: "script",
  run: "browse",
  browse: "address",
  edit: "saved",
  reload: "stop",
  stop: "stale",
  again: "end",
} as const;

const command = "npm run dev";

function Command({ children }: { children: string }) {
  return <pre className="code">{children}</pre>;
}

/** 自分のPCで試す人への手順。結果は本人が見て確かめる */
export function OnComputer({
  step,
  os,
  done,
}: {
  step: keyof typeof next;
  os: Exclude<Device, "screen">;
  done: () => void;
}) {
  const enter = os === "Mac" ? "return" : "Enter";
  const control = os === "Mac" ? "control" : "Ctrl";
  switch (step) {
    case "receive":
      return (
        <>
          <a
            className={buttonVariants({ variant: "secondary" })}
            href="/part-2.zip"
            download="nyanbit-memo.zip"
          >
            <Download aria-hidden size={20} />
            メモのアプリを受け取る
          </a>
          <p>
            {os === "Windows"
              ? "「ダウンロード」を開きます。「nyanbit-memo」をマウスの右ボタンで押し、「すべて展開」を選びます。"
              : "「ダウンロード」を開きます。「nyanbit-memo.zip」が見えたら、素早く2回押します。"}
          </p>
          <p>
            <strong>nyanbit-memo</strong>
            というフォルダの中に、「package.json」や「index.html」が見えたら準備完了です。
          </p>
          <Hint title="nyanbit-memoの中に、また同じ名前がある">
            もう一つ中のフォルダを開きます。「package.json」がすぐ見えるほうを、これから使います。
          </Hint>
          <Next onClick={done}>中のファイルが見えた</Next>
        </>
      );
    case "open":
      return (
        <>
          <p>
            VS Codeの「File（ファイル）」から「Open Folder（フォルダーを開く）」を選び、
            <strong>nyanbit-memo</strong>を開きます。
          </p>
          <p>
            「このフォルダーの作成者を信頼しますか？」と聞かれます。Nyanbitから受け取ったフォルダだと確かめたら、「Yes（はい）」を押します。
          </p>
          <p>左側に「package.json」が見えたら、押して開いてください。</p>
          <Hint title="信頼するか聞かれるのは、なぜ？">
            フォルダの中のプログラムは、PCの中のファイルを読んだり変えたりできます。誰が作ったか分からないフォルダなら、「No（いいえ）」を選びます。
          </Hint>
          <Next onClick={done}>package.jsonを開いた</Next>
        </>
      );
    case "run":
      return (
        <>
          <p>
            VS Codeの「Terminal（ターミナル）」から「New
            Terminal（新しいターミナル）」を選びます。下に出た場所に次の文字を打ち、{enter}
            を押します。
          </p>
          <Command>{command}</Command>
          <p>「メモを開けます: http://localhost:3000」と出たら、サーバーが動いています。</p>
          <Hint title="赤い文字やエラーが出たら">
            <p>「npm が見つからない」という意味なら、Node.jsを入れた後でVS Codeを開き直します。</p>
            <p>
              「package.json」が見つからないという意味なら、開いたフォルダが違います。「package.json」がすぐ見えるフォルダを開き直します。
            </p>
            {os === "Windows" && (
              <p>
                「スクリプトの実行が無効」と出たら、代わりに <code>npm.cmd run dev</code>{" "}
                と打ちます。
              </p>
            )}
            <p>
              「もう使われています」と出たら、前に動かしたサーバーが残っています。そのターミナルで{" "}
              {control} を押しながら C を押して止めます。
            </p>
          </Hint>
          <Next onClick={done}>URLが出た</Next>
        </>
      );
    case "browse":
      return (
        <>
          <p>ブラウザの上にあるURLの欄に、次の文字を打って開きます。</p>
          <Command>http://localhost:3000</Command>
          <p>こう見えたら成功です。</p>
          <MemoList items={basic.filter((item) => shows("daily", item))} />
          <p>
            「足す物」に「ハンカチ」と入力して足します。第1章と同じように、明日の持ち物に出ないか確かめます。
          </p>
          <Next onClick={done}>ハンカチは出なかった</Next>
          <Hint title="ハンカチが出た、画面が違う">
            「メモにある物」で、ハンカチの設定が「今日だけ」か確かめます。画面が開かないときは、ターミナルにURLが出ているか見てください。
          </Hint>
        </>
      );
    case "edit":
      return (
        <>
          <p>VS Codeの左側で「index.html」を開き、この行を探します。</p>
          <pre className="code">
            {"<h1>"}
            <mark>明日の持ち物</mark>
            {"</h1>"}
          </pre>
          <p>
            黄色いところだけを、好きな言葉に変えます。前後の {"<h1>"} と {"</h1>"}{" "}
            は残します。変えたら保存してください。
          </p>
          <div className="key-action">
            <b>保存</b>
            <Shortcut os={os} letter="S" />
          </div>
          <Hint title="ほかの所まで消してしまった">
            <Shortcut os={os} letter="Z" /> を押すと、一つずつ元に戻ります。
          </Hint>
          <Next onClick={done}>保存した。画面を見る</Next>
        </>
      );
    case "reload":
      return (
        <>
          <p>ブラウザの上にある、丸い矢印のボタンを押します。</p>
          <div className="key-action">
            <b>キーでもできます</b>
            <Shortcut os={os} letter="R" />
          </div>
          <Hint title="見出しが変わらない">
            VS
            Codeの「index.html」の名前の横に丸い印があれば、まだ保存していません。保存してから、もう一度再読み込みします。
          </Hint>
          <Next onClick={done}>見出しが変わった</Next>
        </>
      );
    case "stop":
      return (
        <>
          <p>ターミナルの中を1回押してから、このキーを押します。</p>
          <div className="key-action">
            <b>止める</b>
            <span className="shortcut">
              <kbd>{control}</kbd> ＋ <kbd>C</kbd>
            </span>
          </div>
          {os === "Mac" && <p>コピーのときの ⌘ ではなく、control を使います。</p>}
          <p>もう一度文字を打てるようになったら、サーバーは止まっています。</p>
          {os === "Windows" && (
            <p>「バッチ ジョブを終了しますか」と聞かれたら、Y を打ってEnterを押します。</p>
          )}
          <Next onClick={done}>止めた。画面を見る</Next>
        </>
      );
    case "again":
      return (
        <>
          <p>
            今度はボタンで動かします。VS Codeで「package.json」を開き、「dev」に矢印を重ねて「Run
            Script（スクリプトの実行）」を押します。
          </p>
          <p>ターミナルに打つのと、同じ命令が動きます。ブラウザで再読み込みしてください。</p>
          <Hint title="ボタンが出ない">
            ターミナルに、もう一度 <code>{command}</code> と打っても同じです。
          </Hint>
          <Next onClick={done}>変えた見出しが出た</Next>
        </>
      );
    default:
      return step satisfies never;
  }
}
