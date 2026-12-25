import { m } from "$paraglide/messages";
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
export const sample = firstLine + m.ch3_draft_sample_body();
export type DraftRoute = "Windows" | "Mac" | "screen";
export function WriteWhere({ done }: { done: (mode: DraftRoute) => void }) {
  return (
    <>
      <h2>{m.ch3_draft_where_heading()}</h2>
      <p>{m.ch3_draft_where_lead()}</p>
      <Button onClick={() => done("screen")}>{m.ch3_draft_where_screen()}</Button>
      <Choices>
        <Button variant="secondary" onClick={() => done("Windows")}>
          {m.ch3_draft_where_windows()}
        </Button>
        <Button variant="secondary" onClick={() => done("Mac")}>
          {m.ch3_draft_where_mac()}
        </Button>
      </Choices>
      <Hint title={m.ch3_draft_where_hint_title()}>
        {m.ch3_draft_where_hint_before()}
        <KitLink />
        {m.ch3_draft_where_hint_after()}
      </Hint>
    </>
  );
}

type EditStep = "select" | "copy" | "point" | "paste" | "duplicate" | "undo" | "written";
const prompts: Record<EditStep, () => string> = {
  select: () => m.ch3_draft_copy_prompt_select(),
  copy: () => m.ch3_draft_copy_prompt_copy(),
  point: () => m.ch3_draft_copy_prompt_point(),
  paste: () => m.ch3_draft_copy_prompt_paste(),
  duplicate: () => m.ch3_draft_copy_prompt_duplicate(),
  undo: () => m.ch3_draft_copy_prompt_undo(),
  written: () => m.ch3_draft_copy_prompt_written(),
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
        <h2>{m.ch3_draft_copy_heading()}</h2>
        <Badge>{m.ch3_draft_copy_badge()}</Badge>
      </SheetTitle>
      <p role="status">{prompts[stage]()}</p>
      <div className="directory">
        <FilePath place={m.ch3_draft_folder_practice()} file={m.ch3_draft_file_consult()} />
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
          <h3>{m.ch3_draft_editor_heading()}</h3>
          {stage === "point" ? (
            <button
              className="empty-line"
              aria-label={m.ch3_draft_copy_empty_line_label()}
              onClick={() => go("paste")}
            />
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
          {m.ch3_draft_copy_button_copy()}
        </Button>
      )}
      {(stage === "paste" || stage === "duplicate") && (
        <Button onClick={insert}>
          <ClipboardPaste aria-hidden size={18} />
          {stage === "paste"
            ? m.ch3_draft_copy_button_paste()
            : m.ch3_draft_copy_button_paste_again()}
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
          {m.ch3_draft_copy_button_undo()}
        </Button>
      )}
      {stage === "written" && <Next onClick={done}>{m.ch3_draft_copy_next()}</Next>}
      <small>{m.ch3_draft_copy_note()}</small>
    </>
  );
}

export function PcSentence({ os, done }: { os: Exclude<DraftRoute, "screen">; done: () => void }) {
  const [count, advance] = useState(0);
  const steps = [
    {
      text: m.ch3_draft_pc_step1_text(),
      button: m.ch3_draft_pc_step1_button(),
    },
    {
      text: m.ch3_draft_pc_step2_text(),
      letter: "C",
      button: m.ch3_draft_pc_step2_button(),
    },
    {
      text: m.ch3_draft_pc_step3_text(),
      letter: "V",
      button: m.ch3_draft_pc_step3_button(),
    },
    {
      text: m.ch3_draft_pc_step4_text(),
      letter: "Z",
      button: m.ch3_draft_pc_step4_button(),
    },
    {
      text: m.ch3_draft_pc_step5_text(),
      letter: "S",
      button: m.ch3_draft_pc_step5_button(),
    },
  ];
  const step = steps[count] ?? steps[0];
  if (!step) return null;
  return (
    <>
      <SheetTitle>
        <h2>{m.ch3_draft_pc_heading()}</h2>
        <Badge>{m.ch3_draft_pc_badge({ os })}</Badge>
      </SheetTitle>
      <div className="directory">
        <FilePath place={m.ch3_draft_folder_practice()} file={m.ch3_draft_file_consult()} />
        <div className="draft-editor">
          <span className={count < 2 ? "highlight" : ""}>{firstLine}</span>
          <h3>{m.ch3_draft_editor_heading()}</h3>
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
      <Hint title={m.ch3_draft_pc_hint_title()}>{m.ch3_draft_pc_hint_body()}</Hint>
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
      <h2>{pc ? m.ch3_draft_compose_heading_pc() : m.ch3_draft_compose_heading_screen()}</h2>
      {pc ? (
        <ol className="grid gap-2 ps-list-indent marker:font-bold marker:text-list-marker">
          <li>{m.ch3_draft_compose_pc_step1()}</li>
          <li>
            <Shortcut os={route} letter="C" /> {m.ch3_draft_compose_pc_step2()}
          </li>
          <li>
            {route === "Windows"
              ? m.ch3_draft_compose_pc_step3_windows()
              : m.ch3_draft_compose_pc_step3_mac()}
          </li>
          <li>
            <Shortcut os={route} letter="V" /> {m.ch3_draft_compose_pc_step4()}
          </li>
        </ol>
      ) : value.includes(firstLine) ? (
        <p>{m.ch3_draft_compose_screen_append()}</p>
      ) : (
        <p>{m.ch3_draft_compose_screen_prompt()}</p>
      )}
      <label>
        {m.ch3_draft_compose_label()}
        <textarea
          ref={field}
          value={value}
          maxLength={MAX_TEXT}
          rows={3}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      <small>{m.ch3_draft_compose_note()}</small>
      {value.length === MAX_TEXT && <Notice>{m.ch3_draft_compose_max_notice()}</Notice>}
      <Next disabled={!hasOwn} onClick={() => done(false)}>
        {m.ch3_draft_compose_next()}
      </Next>
      <Hint title={m.ch3_draft_compose_hint_title()}>
        {m.ch3_draft_compose_hint_body()}
        <Button
          variant="text"
          onClick={() => {
            if (!hasOwn) setValue(firstLine + m.ch3_draft_compose_starter());
            field.current?.focus();
          }}
        >
          {m.ch3_draft_compose_hint_button()}
        </Button>
      </Hint>
      <Button variant="text" onClick={() => done(true)}>
        {hasOwn ? m.ch3_draft_compose_skip_with_draft() : m.ch3_draft_compose_skip_no_draft()}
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
      <h2>{m.ch3_draft_compare_heading()}</h2>
      {value && (
        <>
          <b>{m.ch3_draft_compare_yours()}</b>
          <blockquote>{value}</blockquote>
        </>
      )}
      <b>{m.ch3_draft_compare_sample()}</b>
      <blockquote>{sample}</blockquote>
      <p>{m.ch3_draft_compare_note()}</p>
      <Next onClick={() => done(Boolean(value))}>
        {value ? m.ch3_draft_compare_next_mine() : m.ch3_draft_compare_next_sample()}
      </Next>
      <Button variant="secondary" onClick={edit}>
        {value ? m.ch3_draft_compare_edit_mine() : m.ch3_draft_compare_edit_empty()}
      </Button>
      {value && (
        <Button variant="text" onClick={() => done(false)}>
          <Check size={16} aria-hidden />
          {m.ch3_draft_compare_use_sample()}
        </Button>
      )}
    </>
  );
}
