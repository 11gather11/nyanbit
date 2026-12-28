import { m } from "$paraglide/messages";
import { useState } from "react";

import { Practice, Step } from "../practice";
import { judge, type Verdict, type Way } from "./judge";

const advice: Record<Exclude<Verdict, "done" | "empty">, () => string> = {
  kana: m.first_fill_kana,
  latin: m.first_fill_latin,
  extra: m.first_fill_extra,
  different: m.first_fill_different,
  typed: m.first_fill_typed,
  retyped: m.first_fill_retyped,
};

/** 決まった文を、欄に1つ入れる練習。合ったその場で「できました」と出す */
export function Fill({
  title,
  want,
  reading,
  start = "",
  way = "type",
  secret = false,
}: {
  title: string;
  want: string;
  /** 変換しなくても、できたことにする読み */
  reading?: string;
  /** 初めから欄に入れておく文 */
  start?: string;
  way?: Way;
  /** 見本を出さない。別のページで見てきてもらうとき */
  secret?: boolean;
}) {
  const [verdict, setVerdict] = useState<Verdict>("empty");
  const [composing, setComposing] = useState(false);
  const [acted, setActed] = useState(false);
  // 終わった欄に、次の練習の文字を入れてしまったか
  const [over, setOver] = useState(false);
  const check = (value: string, now: boolean) => {
    if (verdict === "done") setOver(value !== want);
    else setVerdict(judge(value, { want, reading, way, acted: now }));
  };
  const message = (): string | false => {
    if (verdict === "done") return over ? m.first_fill_over() : m.first_done();
    if (composing) return m.first_fill_composing();
    if (verdict === "empty") return false;
    return secret ? m.first_fill_look() : advice[verdict]();
  };
  return (
    <Practice label={title}>
      <Step title={title}>
        {!secret && (
          <div>
            <p className="text-caption text-muted-foreground">
              {way === "undo" ? m.first_fill_before() : m.first_fill_want()}
            </p>
            <p className="bg-object px-3 py-2 text-title font-bold">{want}</p>
          </div>
        )}
        <input
          aria-label={title}
          autoCapitalize="none"
          autoComplete="off"
          className="min-h-11 w-full border-2 border-input-border bg-background px-3"
          defaultValue={start}
          spellCheck={false}
          onChange={({ currentTarget: { value }, nativeEvent }) => {
            if (!(nativeEvent instanceof InputEvent)) return;
            // 変換の途中の文字は、まだ決まっていないので比べない
            if (nativeEvent.isComposing) return;
            const { inputType } = nativeEvent;
            const now =
              way === "undo"
                ? inputType === "historyUndo"
                : inputType === "insertFromPaste" || (acted && value !== "");
            setActed(now);
            check(value, now);
          }}
          onCompositionEnd={({ currentTarget }) => {
            setComposing(false);
            check(currentTarget.value, acted);
          }}
          onCompositionStart={() => setComposing(true)}
        />
        <Feedback done={verdict === "done"}>{message()}</Feedback>
      </Step>
    </Practice>
  );
}

/** 操作の結果を知らせる1行。文が出ても下がずれないように、高さを先に取る */
export function Feedback({ done, children }: { done: boolean; children: string | false }) {
  return (
    <p className={done ? "min-h-7 font-bold text-primary" : "min-h-7"} role="status">
      {children}
    </p>
  );
}
