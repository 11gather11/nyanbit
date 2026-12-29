import { m } from "$paraglide/messages";
import { createContext, useContext, useState } from "react";

import { Press } from "../practice";
import type { Files } from "./examples";

/** 隣の編集欄に、今入っているコード */
export const CurrentCode = createContext<Files | undefined>(undefined);

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** 頼む文を1回でコピーするボタンと、その結果。コピーできないときは、全部の文を見て自分で選んでもらう */
function CopyAll({ all, label, disabled }: { all: string; label: string; disabled?: boolean }) {
  /** 最後にコピーしようとした文と、できたかどうか */
  const [last, setLast] = useState<{ text: string; done: boolean }>();
  return (
    <>
      <Press
        disabled={disabled}
        main
        onClick={() => void copy(all).then((done) => setLast({ text: all, done }))}
      >
        {label}
      </Press>
      <p role="status">
        {last?.text === all && (last.done ? m.docs_ask_copied() : m.docs_ask_failed())}
      </p>
      <details className="w-full text-caption">
        <summary className="cursor-pointer">{m.docs_ask_all()}</summary>
        <p className="mt-2 border border-border bg-object p-3 font-mono wrap-anywhere whitespace-pre-wrap">
          {all}
        </p>
      </details>
    </>
  );
}

/** AIに頼む文。AIからは画面が見えないので、今のコードを付けて1回でコピーできるようにする */
export function Ask({ text }: { text: string }) {
  const code = useContext(CurrentCode);
  if (!code) throw new Error("Ask は Playground の Try の中に置いてください");
  const files = Object.entries(code).map(([file, body]) => `【${file}】\n${body.trim()}`);
  return (
    <div className="not-prose my-4 grid justify-items-start gap-3">
      <div className="w-full border border-border bg-object p-3 text-caption">
        <p className="whitespace-pre-line">{text}</p>
        <p className="mt-2 text-muted-foreground">{m.docs_ask_with()}</p>
      </div>
      <CopyAll all={[text, ...files].join("\n\n")} label={m.docs_ask_copy()} />
    </div>
  );
}

const questions = [
  { name: "who", label: m.docs_plan_who, example: m.docs_plan_who_example },
  { name: "trouble", label: m.docs_plan_trouble, example: m.docs_plan_trouble_example },
  { name: "goal", label: m.docs_plan_goal, example: m.docs_plan_goal_example },
] as const;

/** 作りたいものを3つの欄に書くと、AIに頼む文になる */
export function Plan() {
  const [plan, setPlan] = useState({ who: "", trouble: "", goal: "" });
  const written = Object.values(plan).every((answer) => answer.trim() !== "");
  return (
    <div className="not-prose my-4 grid justify-items-start gap-3">
      {questions.map(({ name, label, example }) => (
        <label className="grid w-full gap-1" key={name}>
          <span className="font-semibold">{label()}</span>
          <input
            autoComplete="off"
            className="min-h-11 w-full border border-input-border bg-background px-3"
            placeholder={example()}
            value={plan[name]}
            onChange={({ currentTarget: { value } }) => setPlan({ ...plan, [name]: value })}
          />
        </label>
      ))}
      {!written && <p>{m.docs_plan_rest()}</p>}
      <CopyAll all={m.docs_plan_request(plan)} disabled={!written} label={m.docs_plan_copy()} />
    </div>
  );
}
