import { m } from "$paraglide/messages";
import { MessageCircle, Pencil, Send, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

import { instruction, MAX_TEXT, readAnswer, UNSURE, type Ask } from "../consult";
import { Hint, Next, Notice } from "../Frame";

type Options = {
  kind: Ask["kind"];
  draft: string;
  onEdit: (value: string) => void;
  onSample: () => void;
  /** 見本ではなく、実際のAIへの相談を先に勧める */
  real?: boolean;
  /** 教材で試せると確かめたAIの返事 */
  onAnswer: (answer: string) => void;
};

const LIMIT = "limit";

type Mode = "choose" | "check" | "edit" | "review" | "waiting" | "failure";

async function canAsk(check: AbortController): Promise<boolean> {
  const timer = setTimeout(() => check.abort(), 6000);
  try {
    const response = await fetch("/api/ask", { signal: check.signal });
    const data: unknown = await response.json();
    return (
      response.ok &&
      typeof data === "object" &&
      data !== null &&
      "available" in data &&
      data.available === true
    );
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function ask(question: Ask, request: AbortController): Promise<string | undefined> {
  const timer = setTimeout(() => request.abort(), 20000);
  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      signal: request.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(question),
    });
    if (response.status === 429) return LIMIT;
    if (!response.ok) return undefined;
    const result: unknown = await response.json();
    if (typeof result !== "object" || result === null || !("answer" in result)) return undefined;
    const { answer } = result;
    return typeof answer === "string" ? readAnswer(question.kind, answer) : undefined;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

export function Consult({ kind, real = false, draft, onEdit, onSample, onAnswer }: Options) {
  const [mode, setMode] = useState<Mode>("choose");
  const [message, setMessage] = useState("");
  const latest = useRef<AbortController | null>(null);
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => () => latest.current?.abort(), []);
  useEffect(() => {
    if (mode === "choose") return;
    container.current?.focus({ preventScroll: true });
    container.current?.scrollIntoView({ block: "nearest" });
  }, [mode]);
  function failure(note: string) {
    setMode("failure");
    setMessage(note);
  }
  async function open() {
    setMode("check");
    const check = new AbortController();
    latest.current = check;
    if (await canAsk(check)) setMode("edit");
    else failure(m.consult_error_unavailable());
  }
  async function send() {
    if (mode !== "review" || !draft.trim()) return;
    setMode("waiting");
    const request = new AbortController();
    latest.current = request;
    const answer = await ask({ kind, text: draft }, request);
    if (answer === LIMIT) {
      failure(m.consult_error_limit());
    } else if (answer === UNSURE) {
      failure(m.consult_error_unsure());
    } else if (answer) {
      onAnswer(answer);
    } else {
      failure(m.consult_error_failed());
    }
  }
  return (
    <div className="flex min-w-0 flex-col gap-sheet small:text-sheet" ref={container} tabIndex={-1}>
      {mode === "choose" && (
        <>
          <h2>{m.consult_choose_title()}</h2>
          {draft ? <blockquote>{draft}</blockquote> : <p>{m.consult_choose_empty()}</p>}
          <p>{m.consult_choose_sample_note()}</p>
          {!real && <Next onClick={onSample}>{m.consult_try_sample()}</Next>}
          <Button variant={real ? "default" : "secondary"} onClick={() => void open()}>
            <MessageCircle aria-hidden size={19} />
            {real ? m.consult_ask_real_own() : m.consult_ask_real()}
          </Button>
          {real && (
            <Button variant="secondary" onClick={onSample}>
              {m.consult_try_sample()}
            </Button>
          )}
        </>
      )}
      {(mode === "check" || mode === "waiting") && (
        <p role="status">
          {mode === "check" ? m.consult_status_checking() : m.consult_status_waiting()}
        </p>
      )}
      {mode === "edit" && (
        <>
          <h2>{m.consult_edit_title()}</h2>
          <p>{m.consult_edit_privacy()}</p>
          <label>
            {m.consult_edit_label()}
            <textarea
              rows={4}
              maxLength={MAX_TEXT}
              value={draft}
              onChange={(e) => onEdit(e.target.value)}
            />
          </label>
          {draft.length === MAX_TEXT && <Notice>{m.consult_edit_max_length()}</Notice>}
          <Next disabled={!draft.trim()} onClick={() => setMode("review")}>
            {m.consult_edit_next()}
          </Next>
        </>
      )}
      {mode === "review" && (
        <>
          <h2>
            <ShieldCheck size={23} aria-hidden />
            {m.consult_review_title()}
          </h2>
          <blockquote>{draft}</blockquote>
          <p>
            {m.consult_review_destination_before()}
            <strong>{m.consult_review_destination_service()}</strong>
            {m.consult_review_destination_after()}
          </p>
          <Hint title={m.consult_review_instruction_hint()}>
            <pre>{instruction(kind)}</pre>
          </Hint>
          <p className="text-caption text-muted-foreground">
            {m.consult_review_privacy_before()}
            <a
              href="https://developers.cloudflare.com/workers-ai/platform/data-usage/"
              target="_blank"
              rel="noreferrer"
            >
              {m.consult_review_privacy_link()}
            </a>
            {m.consult_review_privacy_after()}
          </p>
          <Button variant="secondary" onClick={() => setMode("edit")}>
            <Pencil size={17} aria-hidden />
            {m.consult_review_edit()}
          </Button>
          <Button onClick={() => void send()}>
            <Send size={18} aria-hidden />
            {m.consult_review_send()}
          </Button>
        </>
      )}
      {mode === "failure" && (
        <>
          <Notice>{message}</Notice>
          <Next onClick={onSample}>{m.consult_failure_try_sample()}</Next>
          <Button variant="text" onClick={() => setMode("choose")}>
            {m.consult_failure_back()}
          </Button>
        </>
      )}
      {(mode === "edit" || mode === "review" || mode === "check") && (
        <Button variant="secondary" onClick={onSample}>
          {m.consult_continue_with_sample()}
        </Button>
      )}
    </div>
  );
}
