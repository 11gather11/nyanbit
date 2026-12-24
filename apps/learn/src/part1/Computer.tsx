import { FolderClosed, Monitor, Laptop, PanelsTopLeft } from "lucide-react";
import { useState, type ReactNode } from "react";
import * as v from "valibot";

import { Choices } from "@/components/sheet";
import { Button } from "@/components/ui/button";

import { pcSteps } from "../chapters/files/chapter";
import { Hint, Next, Notice } from "../Frame";
import { ObjectRow } from "./Items";
import { FilePath, KitLink } from "./Kit";

export const device = v.picklist(["Windows", "Mac", "screen"]);
export type Device = v.InferOutput<typeof device>;
type OS = Exclude<Device, "screen">;

export type PcStep = (typeof pcSteps)[number];

export function Shortcut({ os, letter }: { os: OS; letter: string }) {
  return (
    <span className="shortcut">
      <kbd>{os === "Windows" ? "Ctrl" : "⌘"}</kbd> ＋ <kbd>{letter}</kbd>
    </span>
  );
}

export function SelectDevice({ select }: { select: (os: Device) => void }) {
  return (
    <>
      <h2>どこで練習しますか？</h2>
      <p>PCでは練習用のファイルを使います。この教材があなたの書類を開くことはありません。</p>
      <Choices>
        <Button variant="secondary" onClick={() => select("Windows")}>
          <Monitor aria-hidden size={20} />
          Windows
        </Button>
        <Button variant="secondary" onClick={() => select("Mac")}>
          <Laptop aria-hidden size={20} />
          Mac
        </Button>
      </Choices>
      <Button onClick={() => select("screen")}>
        <PanelsTopLeft aria-hidden size={20} />
        この画面の中で練習
      </Button>
      <small>
        スマホや、PCの種類が分からないときは画面の中で。ファイルを受け取らずに進めます。
      </small>
      <Hint title="スマホで読んで、PCでやってみる">
        このページのアドレスをPCで開き、もくじの第2章を選びます。進んだ場所は端末ごとに記録されます。
        <p className="url">{location.origin}/learn/files</p>
      </Hint>
    </>
  );
}

function DownloadPractice({ next }: { next: () => void }) {
  const [requested, request] = useState(false);
  return (
    <>
      <h2>このPCに練習用の書類を置く</h2>
      <p>
        初めてなら「練習用のファイルを受け取る」を押します。インターネットから手元に書類を受け取ることを
        <strong>ダウンロード</strong>といいます。
      </p>
      <KitLink primary={!requested} onDownload={() => request(true)} />
      {requested && (
        <Notice>
          保存先を聞かれたら「ダウンロード」を選びます。置き換えるか聞かれたら、いったんキャンセルしてください。
        </Notice>
      )}
      {requested ? (
        <Next onClick={next}>受け取った場所を探す</Next>
      ) : (
        <Button variant="secondary" onClick={next}>
          すでに受け取っている
        </Button>
      )}
      <small>まとめた書類の名前は「Nyanbit-第1部.zip」です。このページは開いたままにします。</small>
    </>
  );
}

export function PcGuide({
  os,
  step,
  go,
  finished,
  alternative,
}: {
  os: OS;
  step: PcStep;
  go: (s: PcStep) => void;
  finished: () => void;
  alternative: () => void;
}) {
  const windows = os === "Windows";
  const explorer = windows ? "エクスプローラー" : "Finder";
  const editor = windows ? "メモ帳" : "テキストエディット";
  const key = windows ? "Ctrl" : "⌘（command）";
  const enter = windows ? "Enter" : "return";
  function action(letter: string, title: string) {
    return (
      <div className="key-action">
        <b>{title}</b>
        <Shortcut os={os} letter={letter} />
      </div>
    );
  }
  function page(): ReactNode {
    switch (step) {
      case "receive":
        return <DownloadPractice next={() => go("unpack")} />;
      case "unpack":
        return (
          <>
            <h2>「ダウンロード」を探す</h2>
            <p>
              {windows ? "画面下の黄色いフォルダ" : "画面の端に並ぶアプリのうち、青と白の顔"}
              を押します。書類を探すアプリ<strong>{explorer}</strong>が開きます。
            </p>
            <ObjectRow>
              <FolderClosed size={35} aria-hidden />
              <span>
                左側で「ダウンロード」を選び、<strong>Nyanbit-第1部</strong>を探します。
              </span>
            </ObjectRow>
            <Hint title="ファイルが見つからない">
              ブラウザのダウンロード履歴で、ファイル名の隣にあるフォルダや虫眼鏡を探します。「part-1.zip」という名前のこともあります。
              <KitLink />
            </Hint>
            <Next onClick={() => go("find")}>ファイルを見つけた</Next>
          </>
        );
      case "find":
        return (
          <>
            <h2>「見本」と「練習」を探す</h2>
            <p>ZIPは、いくつかの書類をひとまとめにしたものです。</p>
            <p>
              {windows
                ? "受け取ったZIPをマウスの右ボタンで押して「すべて展開」を選び、画面に沿って中身を取り出します。"
                : "ZIPを素早く2回押します。すでに同じ名前のフォルダがあれば、そちらを開きます。"}
            </p>
            <div className="directory">
              <FilePath place="見本" />
              <FilePath place="練習" />
            </div>
            <Hint title="フォルダが一つしかない">
              同じ名前のフォルダが中にもあるときは、もう一つ先まで開きましょう。置き換えを聞かれたら中止し、別の空の場所に取り出します。
            </Hint>
            <Next onClick={() => go("copy")}>見本と練習が並んでいる</Next>
          </>
        );
      case "copy":
        return (
          <>
            <h2>「見本」から一つコピー</h2>
            <p>
              「見本」を素早く2回押して開きます。これが<strong>ダブルクリック</strong>
              。中の「持ち物」か「持ち物.txt」を<strong>1回だけ</strong>押して選びます。
            </p>
            <FilePath place="見本" file="持ち物" />
            {action("C", "コピー")}
            <p>{key}を押したまま C を1回押して、両方離します。今は見た目が同じでも大丈夫です。</p>
            <Hint title="「.txt」がない、開いてしまった">
              「.txt」は文字のファイルを示す拡張子です。隠れていても名前は変えません。開いたら文字を変えずに書類だけ閉じ、戻って1回押します。
            </Hint>
            <Next onClick={() => go("paste")}>コピーした</Next>
          </>
        );
      case "paste":
        return (
          <>
            <h2>「練習」に貼り付ける</h2>
            <p>
              {explorer}
              の左上にある戻る矢印を押し、「練習」をダブルクリックします。「相談」だけがある場所です。
            </p>
            {action("V", "貼り付け")}
            <p>「相談」と「持ち物」が並んだら成功です。</p>
            <Hint title="置き換えるか聞かれた">
              キャンセルします。前にコピーした「持ち物」があれば、そちらで続けられます。迷うときは、空のフォルダにZIPの中身を取り出し直します。
            </Hint>
            <Next onClick={() => go("open")}>二つのファイルが見えた</Next>
          </>
        );
      case "open":
        return (
          <>
            <h2>開く場所を確かめる</h2>
            <p>
              どのフォルダをたどって開くかを表すのが<strong>パス</strong>
              です。今から直すのはこちら。
            </p>
            <FilePath place="練習" file="持ち物" />
            <p>
              「練習」の中で「持ち物」をダブルクリックします。{editor}などで、3行の文字が見えます。
            </p>
            <Hint title="見本のほうを開いていたら">
              そのまま書類を閉じます。左上の戻る矢印で一つ戻り、「練習」を開きましょう。
            </Hint>
            <Next onClick={() => go("type")}>練習のコピーを開いた</Next>
          </>
        );
      case "type":
        return (
          <>
            <h2>「傘」の左に「青い」を入れる</h2>
            <p>「傘」のすぐ左を1回押します。点滅する線が出たら、そこに文字が入ります。</p>
            <div className="file-text">
              鍵<br />
              財布
              <br />
              <span className="cursor" aria-hidden />傘
            </div>
            <p>
              日本語で <kbd>a</kbd> <kbd>o</kbd> <kbd>i</kbd>{" "}
              と打ちます。「あおい」が出たらスペースキーで「青い」を選び、{enter}で確定します。
            </p>
            <Hint title="aoi と出たら">
              いったん <Shortcut os={os} letter="Z" /> で英字を取り消します。
              {windows
                ? "「半角/全角」を押すか、画面右下の「A」を「あ」に切り替えます。"
                : "「かな」キーか、画面上の入力メニューで「ひらがな」を選びます。"}
              かな入力なら「あ」「お」「い」。すでに「青い」なら確定だけで大丈夫です。
            </Hint>
            <Next onClick={() => go("undo")}>青い傘になった</Next>
          </>
        );
      case "undo":
        return (
          <>
            <h2>一度だけ元に戻す</h2>
            {action("Z", "取り消す")}
            <p>
              「傘」に戻りましたか？　戻る量はアプリによって違います。「練習」のコピーを開いているか確かめて、もう一度「青い」を入れます。
            </p>
            <Hint title="ほかの行も変わった">
              取り消しを続けずに、書類の場所を確かめます。練習のコピーなら、鍵、財布、青い傘の順に1行ずつ書き直せます。
            </Hint>
            <Next onClick={() => go("save")}>もう一度「青い傘」にした</Next>
          </>
        );
      case "save":
        return (
          <>
            <h2>保存して閉じる</h2>
            <div className="file-text">
              鍵<br />
              財布
              <br />
              青い傘
            </div>
            {action("S", "保存")}
            <p>
              書き足した内容を残すのが<strong>保存</strong>
              です。保存できたら「ファイル」から「閉じる」か「タブを閉じる」を選びます。
            </p>
            <Hint title="名前を付けて保存、と出たら">
              いったんキャンセル。まだ書類は閉じず、「練習」のコピーを開いているか確認します。ZIPの中なら、中身を取り出してから開きましょう。
            </Hint>
            <Next onClick={() => go("check")}>保存して閉じた</Next>
          </>
        );
      case "check":
        return (
          <>
            <h2>開き直して確かめる</h2>
            <p>
              {explorer}
              で、二つの「持ち物」を一つずつ開きます。最後の行を見たら、閉じてから次のファイルへ。
            </p>
            <div className="directory">
              <FilePath place="見本" file="持ち物" />
              <FilePath place="練習" file="持ち物" />
            </div>
            <p>どこに「青い」と書いてありますか？</p>
            <Next onClick={finished}>二つとも開き直した</Next>
          </>
        );
      default:
        return step satisfies never;
    }
  }
  return (
    <>
      <div className="self-start rounded-tag bg-tag px-2 py-tag-y text-tag-size font-semibold text-tag-foreground">
        {os}で操作
      </div>
      {page()}
      <Hint title="PCの操作に困ったら">
        教材のタブを開いたまま、下や端に並ぶアプリの絵から行き来できます。キーを一緒に押しにくければ「編集」から選べます。
        <Button variant="text" onClick={alternative}>
          PCの作業を休んで画面で練習する
        </Button>
      </Hint>
    </>
  );
}
