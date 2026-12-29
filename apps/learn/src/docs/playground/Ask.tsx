import { m } from "$paraglide/messages";
import { createContext, useContext, useState } from "react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
      <Button
        disabled={disabled}
        onClick={() => void copy(all).then((done) => setLast({ text: all, done }))}
      >
        {label}
      </Button>
      <p role="status">
        {last?.text === all && (last.done ? m.docs_ask_copied() : m.docs_ask_failed())}
      </p>
      <Collapsible className="w-full">
        <CollapsibleTrigger>{m.docs_ask_all()}</CollapsibleTrigger>
        <CollapsibleContent>
          <p className="border border-border bg-muted p-3 font-mono text-caption wrap-anywhere whitespace-pre-wrap">
            {all}
          </p>
        </CollapsibleContent>
      </Collapsible>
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
      <div className="w-full border border-border bg-muted p-3 text-caption">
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
        <Label className="w-full" layout="above" key={name}>
          <span className="font-semibold">{label()}</span>
          <Input
            autoComplete="off"
            placeholder={example()}
            value={plan[name]}
            onChange={({ currentTarget: { value } }) => setPlan({ ...plan, [name]: value })}
          />
        </Label>
      ))}
      {!written && <p>{m.docs_plan_rest()}</p>}
      <CopyAll all={m.docs_plan_request(plan)} disabled={!written} label={m.docs_plan_copy()} />
    </div>
  );
}
