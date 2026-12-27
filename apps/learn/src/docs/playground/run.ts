import { useEffect, useRef, useState } from "react";
import * as v from "valibot";

import type { Files } from "./examples";

const incoming = v.object({
  kind: v.picklist(["ready", "done", "log", "error"]),
  text: v.string(),
});
const nothing = () => false;
export type Message = { kind: "log" | "error"; text: string; id: number };

/** 文字を出し続けるコードで画面が止まらないように、古いものから捨てる。keep に当てはまるものは残す */
function trim(messages: Message[], keep: (text: string) => boolean) {
  let extra = messages.filter(({ text }) => !keep(text)).length - 50;
  return messages.filter(({ text }) => keep(text) || extra-- <= 0);
}

/** 枠の中でコードを動かし、届いた知らせを集める。code を替えると、最初からやり直す */
export function useRun(code: Files, keep: (text: string) => boolean = nothing) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [done, finish] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      const target = frame.current?.contentWindow;
      if (!target || event.source !== target) return;
      const { success, output } = v.safeParse(incoming, event.data);
      if (!success) return;
      const { kind, text } = output;
      if (kind === "ready") target.postMessage(code, "*");
      else if (kind === "done") finish(true);
      else {
        setMessages((before) =>
          trim([...before, { kind, text, id: (before.at(-1)?.id ?? 0) + 1 }], keep),
        );
      }
    };
    window.addEventListener("message", receive);
    // 受け取る準備ができてから枠を開く。先に開くと、最初の知らせを聞き逃す
    if (frame.current) frame.current.src = "/playground-frame";
    return () => window.removeEventListener("message", receive);
  }, [code, keep]);
  return { frame, done, messages, mistake: messages.find(({ kind }) => kind === "error")?.text };
}
