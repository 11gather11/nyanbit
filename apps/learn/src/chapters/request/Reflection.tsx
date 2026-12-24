import { Download } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";

import { Hint, Notice } from "../../Frame";

export function Reflection({
  withPerson,
  ai,
  pc,
}: {
  withPerson: boolean;
  ai: boolean;
  pc: boolean;
}) {
  const [first, writeFirst] = useState("");
  const [next, writeNext] = useState("");
  const [saved, save] = useState(false);
  const who = withPerson
    ? "相手に質問してから、会話の見本も試した（自己申告）。"
    : "用意された会話で、ユイさんの希望を聞いた。";
  const via = ai
    ? "AIから返事を受け取り、教材のコピーで二つの案を試した。"
    : "教材の見本で二つの案を試した。";
  const where = pc
    ? "PCの案内で依頼を書いた（自己申告）。"
    : "画面の中でコピーと取り消しを練習した。";
  function download() {
    const summary = [
      "Nyanbit　第1部　持ち物メモ",
      "第3章で通ったところ",
      who,
      where,
      via,
      "",
      "自分で試したこと",
      first.trim() || "（あとで書く）",
      "",
      "次に試したいこと",
      next.trim() || "（あとで書く）",
      "",
    ].join("\n");
    const url = URL.createObjectURL(new Blob([summary], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "Nyanbit-振り返り.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    save(true);
  }
  return (
    <>
      <h2>自分のために、一言残す</h2>
      <Callout variant="success">
        <b>第3章で通ったところ</b>
        <ul className="ps-callout-indent text-callout-list [&>li]:mt-[0.4rem]">
          <li>{who}</li>
          <li>{where}</li>
          <li>{via}</li>
        </ul>
      </Callout>
      <label>
        自分で試したこと
        <textarea
          value={first}
          onChange={(e) => {
            save(false);
            writeFirst(e.target.value);
          }}
          rows={2}
          maxLength={400}
        />
      </label>
      <label>
        次に試したいこと
        <textarea
          value={next}
          onChange={(e) => {
            save(false);
            writeNext(e.target.value);
          }}
          rows={2}
          maxLength={400}
        />
      </label>
      <Button onClick={download}>
        <Download size={19} aria-hidden />
        振り返りをファイルにする
      </Button>
      {saved && (
        <Notice good>
          ダウンロードした場所に「Nyanbit-振り返り.txt」があるか確認してください。
        </Notice>
      )}
      <small>
        書いた文は送信されません。ここを離れると消えるので、紙に書き留めても大丈夫です。
      </small>
      <Hint title="次は何を学ぶ？">
        公開中の教材は第1部までです。第2部では、コードを読み書きするアプリ「VS
        Code」で、持ち物メモの決まりを探します。
      </Hint>
    </>
  );
}
