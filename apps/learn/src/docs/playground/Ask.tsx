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

/** AIに頼む文。AIからは画面が見えないので、今のコードを付けて1回でコピーできるようにする */
export function Ask({ text }: { text: string }) {
  const code = useContext(CurrentCode);
  /** 最後にコピーしようとした文と、できたかどうか */
  const [last, setLast] = useState<{ text: string; done: boolean }>();
  if (!code) throw new Error("Ask は Playground の Try の中に置いてください");
  const all = [
    text,
    ...Object.entries(code).map(([file, body]) => `【${file}】\n${body.trim()}`),
  ].join("\n\n");
  return (
    <div className="not-prose my-4 grid justify-items-start gap-3">
      <div className="w-full border border-border bg-object p-3 text-caption">
        <p className="whitespace-pre-line">{text}</p>
        <p className="mt-2 text-muted-foreground">{m.docs_ask_with()}</p>
      </div>
      <Press main onClick={() => void copy(all).then((done) => setLast({ text: all, done }))}>
        {m.docs_ask_copy()}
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
    </div>
  );
}
