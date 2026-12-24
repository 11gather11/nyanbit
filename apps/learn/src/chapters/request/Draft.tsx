import { Check, Copy, ClipboardPaste, Undo2 } from "lucide-react";
import { useRef, useState } from "react";

import { Choices, SheetTitle } from "@/components/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import note from "../../../../../docs/curriculum/part-1/練習/相談.txt?raw";
import { MAX_TEXT } from "../../consult";
import { Hint, Next, Notice } from "../../Frame";
import { Shortcut } from "../../part1/Computer";
import { FilePath, KitLink } from "../../part1/Kit";

export const firstLine = note.trim().split(/\r?\n/)[0] ?? "";
export const sample =
  firstLine +
  "傘に印を付けたら「残り」から外してください。「全部」では、傘を入れたことが分かるようにしてください。";
export type DraftRoute = "Windows" | "Mac" | "screen";
export function WriteWhere({ done }: { done: (mode: DraftRoute) => void }) {
  return (
    <>
      <h2>どこに下書きする？</h2>
      <p>自分なら、AIにどう頼みますか。まずは頭の中で一言、考えてみましょう。</p>
      <Button onClick={() => done("screen")}>この画面で書く</Button>
      <Choices>
        <Button variant="secondary" onClick={() => done("Windows")}>
          Windowsで
        </Button>
        <Button variant="secondary" onClick={() => done("Mac")}>
          Macで
        </Button>
      </Choices>
      <Hint title="PCで使うファイルは？">
        前の章で受け取った「練習」の中の「相談.txt」です。見当たらなければ、ここで受け取れます。
        <KitLink />
        ZIPを開くところは第2章の「練習の道具を用意する」で確認できます。
      </Hint>
    </>
  );
}

type EditStep = "select" | "copy" | "point" | "paste" | "duplicate" | "undo" | "written";
const prompts: Record<EditStep, string> = {
  select: "点線で囲まれた最初の一文を、1回押して選びます。",
  copy: "色が付いた部分をコピーします。",
  point: "「下書き」の下の空いた行を押します。",
  paste: "線が移りました。ここに貼り付けます。",
  duplicate: "もう一度貼り付けて、取り消しを練習します。",
  undo: "最後の貼り付けだけを取り消して、一文に戻します。",
  written: "上に元の文を残して、下書きに一文だけ残せました。",
};

export function CopySentence({ done }: { done: () => void }) {
  const [stage, go] = useState<EditStep>("select");
  const [clipboard, copy] = useState("");
  const [pasted, paste] = useState<string[]>([]);
  const selection = stage === "copy" || stage === "point";
  const active = stage === "paste" || pasted.length > 0;
  function insert() {
    paste([...pasted, clipboard]);
    go(stage === "paste" ? "duplicate" : "undo");
  }
  return (
    <>
      <SheetTitle>
        <h2>一文だけ写そう</h2>
        <Badge>画面で練習</Badge>
      </SheetTitle>
      <p role="status">{prompts[stage]}</p>
      <div className="directory">
        <FilePath place="練習" file="相談" />
        <div className="draft-editor">
          {stage === "select" ? (
            <button className="select-line" onClick={() => go("copy")}>
              {firstLine}
            </button>
          ) : (
            <p>
              <span className={selection ? "highlight" : ""}>{firstLine}</span>
            </p>
          )}
          <h3>下書き</h3>
          {stage === "point" ? (
            <button className="empty-line" aria-label="下書きの空行" onClick={() => go("paste")} />
          ) : (
            <div className="typed-line">
              {pasted.join("")}
              {active && <span className="cursor" aria-hidden />}
            </div>
          )}
        </div>
      </div>
      {stage === "copy" && (
        <Button
          onClick={() => {
            copy(firstLine);
            go("point");
          }}
        >
          <Copy aria-hidden size={18} />
          コピー
        </Button>
      )}
      {(stage === "paste" || stage === "duplicate") && (
        <Button onClick={insert}>
          <ClipboardPaste aria-hidden size={18} />
          {stage === "paste" ? "貼り付け" : "もう一度貼り付け"}
        </Button>
      )}
      {stage === "undo" && (
        <Button
          variant="secondary"
          onClick={() => {
            paste(pasted.slice(0, -1));
            go("written");
          }}
        >
          <Undo2 aria-hidden size={18} />
          最後の貼り付けを取り消す
        </Button>
      )}
      {stage === "written" && <Next onClick={done}>依頼を書き足す</Next>}
      <small>コピーした文は教材の中だけで使います。</small>
    </>
  );
}

export function PcSentence({ os, done }: { os: Exclude<DraftRoute, "screen">; done: () => void }) {
  const [count, advance] = useState(0);
  const steps = [
    {
      text: "第2章で受け取った「練習」の中の「相談」を開きます。「持」の左でマウスの左ボタンを押したまま、「。」の右まで動かして離してください。",
      button: "一文だけ選んだ",
    },
    {
      text: "色の付いた一文をコピーしてから「下書き」のすぐ下の空行を押します。",
      letter: "C",
      button: "空行に線を移した",
    },
    {
      text: "貼り付けます。もう一度同じキーを押して、二度貼り付けた状態にします。",
      letter: "V",
      button: "同じ文が二つ並んだ",
    },
    {
      text: "最後の貼り付けだけを取り消して、一文に戻します。",
      letter: "Z",
      button: "一文に戻した",
    },
    {
      text: "その「。」の右に、傘のことを自分の言葉で書き足し、保存します。練習の話だけにしてください。",
      letter: "S",
      button: "依頼を書いて保存した",
    },
  ];
  const step = steps[count] ?? steps[0];
  if (!step) return null;
  return (
    <>
      <SheetTitle>
        <h2>相談.txt を開いて書く</h2>
        <Badge>{os}で操作</Badge>
      </SheetTitle>
      <div className="directory">
        <FilePath place="練習" file="相談" />
        <div className="draft-editor">
          <span className={count < 2 ? "highlight" : ""}>{firstLine}</span>
          <h3>下書き</h3>
          {count >= 3 ? firstLine.repeat(count === 3 ? 2 : 1) : null}
          {count > 0 && <span className="cursor" aria-hidden />}
        </div>
      </div>
      <p role="status">{step.text}</p>
      {step.letter && (
        <div>
          <Shortcut os={os} letter={step.letter} />
        </div>
      )}
      <Next onClick={() => (count === steps.length - 1 ? done() : advance(count + 1))}>
        {step.button}
      </Next>
      <Hint title="選択や貼り付けで困ったら">
        「持」の左を押し、Shiftを押しながら右矢印で選ぶ方法もあります。貼り付ける前に、線が「下書き」の下にあるか確認してください。空行がなければ「き」の右で改行します。
      </Hint>
    </>
  );
}

export function Compose({
  value,
  setValue,
  route,
  done,
}: {
  value: string;
  setValue: (s: string) => void;
  route: DraftRoute;
  done: (useSample: boolean) => void;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  const hasOwn = Boolean(value.trim().replaceAll(firstLine, "").trim());
  const pc = route !== "screen";
  return (
    <>
      <h2>{pc ? "下書きの文だけを使う" : "あなたなら、どう頼む？"}</h2>
      {pc ? (
        <ol className="grid gap-2 ps-list-indent marker:font-bold marker:text-list-marker">
          <li>「相談」を開き、「下書き」の下に書いた文だけを選びます。</li>
          <li>
            <Shortcut os={route} letter="C" /> でコピーします。
          </li>
          <li>
            {route === "Windows" ? "画面の下" : "画面の端"}
            に並ぶアプリからブラウザを選び、このページの入力欄を1回押します。
          </li>
          <li>
            <Shortcut os={route} letter="V" /> で貼り付けます。
          </li>
        </ol>
      ) : value.includes(firstLine) ? (
        <p>最初の文の後に、希望を書き足します。</p>
      ) : (
        <p>「傘に印を付けたら…」に続けて、自分の言葉で書いてみましょう。</p>
      )}
      <label>
        AIに相談する文
        <textarea
          ref={field}
          value={value}
          maxLength={MAX_TEXT}
          rows={3}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      <small>本名や本当の予定は書かずに。文はまだ送られず、章を離れると消えます。</small>
      {value.length === MAX_TEXT && (
        <Notice>欄に入るのはここまでです。文の終わりを確認しましょう。</Notice>
      )}
      <Next disabled={!hasOwn} onClick={() => done(false)}>
        自分の文を例文と比べる
      </Next>
      <Hint title="書き始めるヒント">
        「傘に印を付けたら…」に続けてみます。
        <Button
          variant="text"
          onClick={() => {
            if (!hasOwn) setValue(firstLine + "傘に印を付けたら、");
            field.current?.focus();
          }}
        >
          入力欄で続ける
        </Button>
      </Hint>
      <Button variant="text" onClick={() => done(true)}>
        {hasOwn ? "下書きを残して、例文で続ける" : "声に出して、例文で続ける"}
      </Button>
    </>
  );
}

export function CompareWords({
  value,
  edit,
  done,
}: {
  value: string;
  edit: () => void;
  done: (useMine: boolean) => void;
}) {
  return (
    <>
      <h2>玄関での希望も伝わる？</h2>
      {value && (
        <>
          <b>あなたの文</b>
          <blockquote>{value}</blockquote>
        </>
      )}
      <b>依頼の例文</b>
      <blockquote>{sample}</blockquote>
      <p>言い方は自由です。人の名前や、本当の予定が混ざっていないかも確かめましょう。</p>
      <Next onClick={() => done(Boolean(value))}>
        {value ? "自分の文で相談へ" : "例文で相談へ"}
      </Next>
      <Button variant="secondary" onClick={edit}>
        {value ? "下書きを直す" : "自分で書いてみる"}
      </Button>
      {value && (
        <Button variant="text" onClick={() => done(false)}>
          <Check size={16} aria-hidden />
          例文を使う
        </Button>
      )}
    </>
  );
}
