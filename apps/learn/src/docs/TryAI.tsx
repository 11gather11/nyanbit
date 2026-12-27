import { m } from "$paraglide/messages";
import { useHydrated } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { holds, inWords, parse, wordsIn } from "./ask/condition";
import { instruction, MAX_TEXT } from "./ask/consult";
import { requestCondition, type Reply } from "./ask/request";
import { basic, type Item } from "./items";
import { Output, Practice, Press, Step } from "./practice";

const items: readonly Item[] = [
  ...basic,
  { name: "ハンカチ", when: "今日だけ" },
  { name: "傘", when: "今日だけ" },
];
const sample = "item.when === '毎日'";
const trouble: Record<Exclude<Reply["kind"], "code">, () => string> = {
  unavailable: m.docs_ask_unavailable,
  limit: m.docs_ask_limit,
  unsure: m.docs_ask_unsure,
  failed: m.docs_ask_failed,
};

type Stage =
  | { at: "write"; note?: string }
  | { at: "review" | "checking" | "waiting" }
  | { at: "read"; text: string; code: string; real: boolean };

/** 頼む、送る内容を確かめる、返事を読む、結果を見る。下書きは保存しない */
export function TryAI() {
  // 画面の準備ができる前に打った文字は消えてしまうので、それまで入力を止める
  const ready = useHydrated();
  const [draft, write] = useState<string>(m.docs_ask_first());
  const [stage, go] = useState<Stage>({ at: "write" });
  const asking = useRef<AbortController>(null);
  useEffect(() => () => asking.current?.abort(), []);
  async function send() {
    const text = draft;
    const request = new AbortController();
    asking.current = request;
    go({ at: "checking" });
    const reply = await requestCondition(text, request.signal, () => go({ at: "waiting" }));
    if (request.signal.aborted) return;
    if (reply.kind === "code") go({ at: "read", text, code: reply.code, real: true });
    else go({ at: "write", note: trouble[reply.kind]() });
  }
  const showSample = () =>
    go({ at: "read", text: m.docs_ask_sample_text(), code: sample, real: false });
  return (
    <Practice label={m.docs_ask_label()}>
      {stage.at === "write" && (
        <Step title={m.docs_ask_write()}>
          {stage.note && <p role="alert">{stage.note}</p>}
          <label className="grid gap-1">
            {m.docs_ask_text()}
            <textarea
              className="w-full rounded-button border border-input-border bg-background p-3"
              rows={3}
              disabled={!ready}
              maxLength={MAX_TEXT}
              value={draft}
              onChange={(event) => write(event.target.value)}
            />
          </label>
          <p className="text-caption text-muted-foreground">
            {draft.length === MAX_TEXT ? m.docs_ask_full() : m.docs_ask_privacy()}
          </p>
          <div className="flex flex-wrap gap-2">
            <Press main disabled={!draft.trim()} onClick={() => go({ at: "review" })}>
              {m.docs_ask_check()}
            </Press>
            <Press onClick={showSample}>{m.docs_ask_sample()}</Press>
          </div>
        </Step>
      )}
      {stage.at === "review" && (
        <Step title={m.docs_ask_review()}>
          <Output>{draft}</Output>
          <p>{m.docs_ask_destination()}</p>
          <details>
            <summary className="cursor-pointer">{m.docs_ask_instruction()}</summary>
            <Output>{instruction}</Output>
          </details>
          <p className="text-caption text-muted-foreground">
            {m.docs_ask_handling()}{" "}
            <a
              className="text-primary underline"
              href="https://developers.cloudflare.com/workers-ai/platform/data-usage/"
              target="_blank"
              rel="noreferrer"
            >
              {m.docs_ask_policy()}
            </a>
          </p>
          <div className="flex flex-wrap gap-2">
            <Press main onClick={() => void send()}>
              {m.docs_ask_send()}
            </Press>
            <Press onClick={() => go({ at: "write" })}>{m.docs_ask_edit()}</Press>
            <Press onClick={showSample}>{m.docs_ask_sample()}</Press>
          </div>
        </Step>
      )}
      {(stage.at === "checking" || stage.at === "waiting") && (
        <p className="p-4" role="status">
          {stage.at === "checking" ? m.docs_ask_checking() : m.docs_ask_waiting()}
        </p>
      )}
      {stage.at === "read" && (
        <Read
          text={stage.text}
          code={stage.code}
          real={stage.real}
          again={() => go({ at: "write" })}
        />
      )}
    </Practice>
  );
}

function Read({
  text,
  code,
  real,
  again,
}: {
  text: string;
  code: string;
  real: boolean;
  again: () => void;
}) {
  const condition = parse(code);
  if (!condition) return null;
  return (
    <>
      <Step title={real ? m.docs_ask_reply() : m.docs_ask_reply_sample()}>
        <p>{m.docs_ask_request({ text })}</p>
        <Output>
          <code>{code}</code>
        </Output>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          {wordsIn(code).map(([word, meaning]) => (
            <div className="contents" key={word}>
              <dt className="font-mono">{word}</dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
        <p>{m.docs_ask_meaning({ condition: inWords(condition) })}</p>
      </Step>
      <Step title={m.docs_ask_result()}>
        <table className="w-full text-left">
          <thead className="text-muted-foreground">
            <tr>
              <th className="py-1 font-normal">{m.docs_condition_column_item()}</th>
              <th className="font-normal">{m.docs_condition_column_when()}</th>
              <th className="font-normal">{m.docs_condition_column_memo()}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr className="border-t border-border" key={item.name}>
                <th className="py-2 font-medium">{item.name}</th>
                <td>{item.when}</td>
                <td className={holds(condition, item) ? "font-semibold text-primary" : ""}>
                  {holds(condition, item) ? m.docs_condition_shown() : m.docs_condition_hidden()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>{m.docs_ask_decide()}</p>
        <div>
          <Press onClick={again}>{m.docs_ask_again()}</Press>
        </div>
      </Step>
    </>
  );
}
