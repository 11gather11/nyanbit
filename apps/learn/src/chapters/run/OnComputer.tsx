import { m } from "$paraglide/messages";
import { Download } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

import { Hint, Next } from "../../Frame";
import { Shortcut, type Device } from "../../part1/Computer";
import { MemoList } from "../tomorrow/Code";
import { basic, shows } from "../tomorrow/model";

export const next = {
  receive: "open",
  open: "script",
  run: "browse",
  browse: "address",
  edit: "saved",
  reload: "stop",
  stop: "stale",
  again: "end",
} as const;

const command = "npm run dev";

function Command({ children }: { children: string }) {
  return <pre className="code">{children}</pre>;
}

/** 自分のPCで試す人への手順。結果は本人が見て確かめる */
export function OnComputer({
  step,
  os,
  done,
}: {
  step: keyof typeof next;
  os: Exclude<Device, "screen">;
  done: () => void;
}) {
  const enter = os === "Mac" ? "return" : "Enter";
  const control = os === "Mac" ? "control" : "Ctrl";
  switch (step) {
    case "receive":
      return (
        <>
          <a
            className={buttonVariants({ variant: "secondary" })}
            href="/part-2.zip"
            download="nyanbit-memo.zip"
          >
            <Download aria-hidden size={20} />
            {m.ch4_pc_receive_download()}
          </a>
          <p>
            {os === "Windows" ? m.ch4_pc_receive_extract_windows() : m.ch4_pc_receive_extract_mac()}
          </p>
          <p>
            <strong>nyanbit-memo</strong>
            {m.ch4_pc_receive_ready_after()}
          </p>
          <Hint title={m.ch4_pc_receive_hint_title()}>{m.ch4_pc_receive_hint_body()}</Hint>
          <Next onClick={done}>{m.ch4_pc_receive_next()}</Next>
        </>
      );
    case "open":
      return (
        <>
          <p>
            {m.ch4_pc_open_step1_before()}
            <strong>nyanbit-memo</strong>
            {m.ch4_pc_open_step1_after()}
          </p>
          <p>{m.ch4_pc_open_trust()}</p>
          <p>{m.ch4_pc_open_package()}</p>
          <Hint title={m.ch4_pc_open_hint_title()}>{m.ch4_pc_open_hint_body()}</Hint>
          <Next onClick={done}>{m.ch4_pc_open_next()}</Next>
        </>
      );
    case "run":
      return (
        <>
          <p>{m.ch4_pc_run_terminal({ enter })}</p>
          <Command>{command}</Command>
          <p>{m.ch4_pc_run_started()}</p>
          <Hint title={m.ch4_pc_run_hint_title()}>
            <p>{m.ch4_pc_run_hint_npm()}</p>
            <p>{m.ch4_pc_run_hint_package()}</p>
            {os === "Windows" && (
              <p>
                {m.ch4_pc_run_hint_policy_before()}
                <code>npm.cmd run dev</code>
                {m.ch4_pc_run_hint_policy_after()}
              </p>
            )}
            <p>{m.ch4_pc_run_hint_in_use({ control })}</p>
          </Hint>
          <Next onClick={done}>{m.ch4_pc_run_next()}</Next>
        </>
      );
    case "browse":
      return (
        <>
          <p>{m.ch4_pc_browse_open()}</p>
          <Command>http://localhost:3000</Command>
          <p>{m.ch4_pc_browse_success()}</p>
          <MemoList items={basic.filter((item) => shows("daily", item))} />
          <p>{m.ch4_pc_browse_check()}</p>
          <Next onClick={done}>{m.ch4_pc_browse_next()}</Next>
          <Hint title={m.ch4_pc_browse_hint_title()}>{m.ch4_pc_browse_hint_body()}</Hint>
        </>
      );
    case "edit":
      return (
        <>
          <p>{m.ch4_pc_edit_find()}</p>
          <pre className="code">
            {"<h1>"}
            <mark>{m.ch4_pc_edit_sample_heading()}</mark>
            {"</h1>"}
          </pre>
          <p>{m.ch4_pc_edit_change()}</p>
          <div className="key-action">
            <b>{m.ch4_pc_edit_save_label()}</b>
            <Shortcut os={os} letter="S" />
          </div>
          <Hint title={m.ch4_pc_edit_hint_title()}>
            <Shortcut os={os} letter="Z" />
            {m.ch4_pc_edit_hint_body_after()}
          </Hint>
          <Next onClick={done}>{m.ch4_pc_edit_next()}</Next>
        </>
      );
    case "reload":
      return (
        <>
          <p>{m.ch4_pc_reload_button()}</p>
          <div className="key-action">
            <b>{m.ch4_pc_reload_shortcut_label()}</b>
            <Shortcut os={os} letter="R" />
          </div>
          <Hint title={m.ch4_pc_reload_hint_title()}>{m.ch4_pc_reload_hint_body()}</Hint>
          <Next onClick={done}>{m.ch4_pc_reload_next()}</Next>
        </>
      );
    case "stop":
      return (
        <>
          <p>{m.ch4_pc_stop_press()}</p>
          <div className="key-action">
            <b>{m.ch4_pc_stop_shortcut_label()}</b>
            <span className="shortcut">
              <kbd>{control}</kbd> ＋ <kbd>C</kbd>
            </span>
          </div>
          {os === "Mac" && <p>{m.ch4_pc_stop_mac_note()}</p>}
          <p>{m.ch4_pc_stop_done()}</p>
          {os === "Windows" && <p>{m.ch4_pc_stop_windows_note()}</p>}
          <Next onClick={done}>{m.ch4_pc_stop_next()}</Next>
        </>
      );
    case "again":
      return (
        <>
          <p>{m.ch4_pc_again_button()}</p>
          <p>{m.ch4_pc_again_reload()}</p>
          <Hint title={m.ch4_pc_again_hint_title()}>
            {m.ch4_pc_again_hint_before()}
            <code>{command}</code>
            {m.ch4_pc_again_hint_after()}
          </Hint>
          <Next onClick={done}>{m.ch4_pc_again_next()}</Next>
        </>
      );
    default:
      return step satisfies never;
  }
}
