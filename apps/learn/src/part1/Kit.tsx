import { m } from "$paraglide/messages";
import {
  ChevronRight,
  Copy,
  Download,
  FileText,
  FolderClosed,
  FolderOpen,
  Undo2,
} from "lucide-react";
import { useState } from "react";

import { SheetTitle } from "@/components/sheet";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";

import written from "../../../../docs/curriculum/part-1/見本/持ち物.txt?raw";
import { Hint, Next, Notice } from "../Frame";

export const original = written.trim().split(/\r?\n/);

export function KitLink({
  onDownload,
  primary = false,
}: {
  onDownload?: () => void;
  primary?: boolean;
}) {
  return (
    <a
      className={buttonVariants({ variant: primary ? "default" : "secondary" })}
      href="/part-1.zip"
      download="Nyanbit-第1部.zip"
      onClick={onDownload}
    >
      <Download aria-hidden size={20} />
      {m.part1_kit_download()}
    </a>
  );
}

export function FilePath({ place, file }: { place: string; file?: string }) {
  return (
    <div className="file-path">
      <FolderOpen aria-hidden size={20} />
      {place}
      {file && (
        <>
          <ChevronRight aria-hidden size={16} />
          {file}.txt
        </>
      )}
    </div>
  );
}

type FolderKey = "root" | "sample" | "practice";

const folderLabel: Record<FolderKey, () => string> = {
  root: m.part1_folder_part1,
  sample: m.part1_folder_sample,
  practice: m.part1_folder_practice,
};

export function CopyPractice({ done }: { done: () => void }) {
  const [folder, open] = useState<FolderKey>("root");
  const [selected, select] = useState(false);
  const [copied, copy] = useState(false);
  const [pasted, paste] = useState(false);
  const [tip, say] = useState("");
  function enter(next: FolderKey) {
    open(next);
    select(false);
    say("");
  }
  const isRoot = folder === "root";
  const isSource = folder === "sample";
  const steps = () => {
    if (isRoot)
      return !copied ? m.part1_copy_step_open_sample() : m.part1_copy_step_open_practice();
    if (isSource)
      return copied
        ? m.part1_copy_step_back_to_part1()
        : selected
          ? m.part1_copy_step_press_copy()
          : m.part1_copy_step_select_file();
    if (!copied) return m.part1_copy_step_wrong_folder();
    return pasted ? m.part1_copy_step_pasted() : m.part1_copy_step_press_paste();
  };
  return (
    <>
      <SheetTitle>
        <h2>{m.part1_copy_title()}</h2>
        <Badge>{m.part1_screen_badge()}</Badge>
      </SheetTitle>
      <p role="status">{steps()}</p>
      <div className="directory">
        <div className="dir-top">
          <FilePath place={folderLabel[folder]()} />
          {!isRoot && (
            <Button variant="text" onClick={() => enter("root")}>
              {m.part1_copy_back_to_part1()}
            </Button>
          )}
        </div>
        {isRoot ? (
          (["sample", "practice"] as const).map((key) => (
            <button key={key} onClick={() => enter(key)}>
              <FolderClosed aria-hidden />
              {folderLabel[key]()}
              <ChevronRight aria-hidden />
            </button>
          ))
        ) : (
          <>
            {!isSource && (
              <button onClick={() => say(m.part1_copy_consult_tip())}>
                <FileText aria-hidden />
                {m.part1_file_consult_txt()}
              </button>
            )}
            {(isSource || pasted) && (
              <button
                aria-pressed={selected}
                onClick={() => {
                  select(true);
                  say("");
                }}
              >
                <FileText aria-hidden />
                {m.part1_file_items_txt()}
              </button>
            )}
          </>
        )}
      </div>
      {tip && <Notice>{tip}</Notice>}
      {isSource && selected && !copied && (
        <Button onClick={() => copy(true)}>
          <Copy aria-hidden size={18} />
          {m.part1_action_copy()}
        </Button>
      )}
      {!isRoot &&
        !isSource &&
        copied &&
        (!pasted ? (
          <Button
            onClick={() => {
              paste(true);
              say("");
            }}
          >
            {m.part1_action_paste()}
          </Button>
        ) : (
          <Next onClick={done}>{m.part1_copy_next()}</Next>
        ))}
      <small>{m.part1_copy_ext_note()}</small>
    </>
  );
}

type EditState = "place" | "kana" | "convert" | "fix" | "undo" | "save";
const prompt: Record<EditState, () => string> = {
  place: m.part1_type_prompt_place,
  kana: m.part1_type_prompt_kana,
  convert: m.part1_type_prompt_convert,
  fix: m.part1_type_prompt_fix,
  undo: m.part1_type_prompt_undo,
  save: m.part1_type_prompt_save,
};
export function TypePractice({ done }: { done: (text: string) => void }) {
  const [stage, go] = useState<EditState>("place");
  const [again, undo] = useState(false);
  const [tip, say] = useState("");
  function pick(line: string) {
    if (line === "傘") {
      say("");
      go("kana");
    } else {
      say(m.part1_type_wrong_line({ line }));
    }
  }
  const value =
    stage === "convert"
      ? m.part1_type_input_kana()
      : stage === "kana"
        ? ""
        : m.part1_type_input_kanji();
  return (
    <>
      <SheetTitle>
        <h2>{m.part1_type_title()}</h2>
        <Badge>{m.part1_screen_badge()}</Badge>
      </SheetTitle>
      <p role="status">
        {again && stage === "kana" ? m.part1_type_prompt_again() : prompt[stage]()}
      </p>
      <div className="directory">
        <FilePath place={m.part1_folder_practice()} file={m.part1_file_items()} />
        {stage === "place" ? (
          original.map((line) => (
            <button key={line} onClick={() => pick(line)}>
              {line}
            </button>
          ))
        ) : (
          <div className="file-text">
            {original.map((line) => (
              <div key={line}>
                {line === "傘" && (
                  <>
                    <span className={stage === "convert" || stage === "fix" ? "converting" : ""}>
                      {value}
                    </span>
                    <span className="cursor" aria-hidden />
                  </>
                )}
                {line}
              </div>
            ))}
          </div>
        )}
      </div>
      {tip && <Notice>{tip}</Notice>}
      {stage === "kana" && (
        <Button onClick={() => go("convert")}>{m.part1_type_input_kana()}</Button>
      )}
      {stage === "convert" && <Button onClick={() => go("fix")}>{m.part1_type_convert()}</Button>}
      {stage === "fix" && (
        <Button onClick={() => go(again ? "save" : "undo")}>{m.part1_type_fix()}</Button>
      )}
      {stage === "undo" && (
        <Button
          variant="secondary"
          onClick={() => {
            go("kana");
            undo(true);
          }}
        >
          <Undo2 aria-hidden size={18} />
          {m.part1_type_undo()}
        </Button>
      )}
      {stage === "save" && <Next onClick={() => done("青い傘")}>{m.part1_pc_save_title()}</Next>}
      <Hint title={m.part1_type_hint_title()}>{m.part1_type_hint_body()}</Hint>
    </>
  );
}

export function OpenBoth({ copy, done }: { copy: readonly string[]; done: () => void }) {
  const [folder, open] = useState<"sample" | "practice">();
  const [seen, read] = useState<string[]>([]);
  function close() {
    if (folder && !seen.includes(folder)) read([...seen, folder]);
    open(undefined);
  }
  return (
    <>
      <SheetTitle>
        <h2>{m.part1_open_both_title()}</h2>
        <Badge>{m.part1_screen_badge()}</Badge>
      </SheetTitle>
      {folder ? (
        <>
          <div className="directory">
            <FilePath place={folderLabel[folder]()} file={m.part1_file_items()} />
            <div className="file-text">{(folder === "sample" ? original : copy).join("\n")}</div>
          </div>
          <Button variant="secondary" onClick={close}>
            {m.part1_open_both_close()}
          </Button>
        </>
      ) : (
        <>
          <p>{m.part1_open_both_intro()}</p>
          {(["sample", "practice"] as const).map((place) => (
            <Button variant="secondary" align="between" key={place} onClick={() => open(place)}>
              <FilePath place={folderLabel[place]()} file={m.part1_file_items()} />
              <b>{seen.includes(place) ? m.part1_open_both_checked() : m.part1_open_both_open()}</b>
            </Button>
          ))}
          {seen.length === 2 && <Next onClick={done}>{m.part1_open_both_next()}</Next>}
        </>
      )}
    </>
  );
}
