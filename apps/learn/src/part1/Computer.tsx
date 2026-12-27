import { m } from "$paraglide/messages";
import { FolderClosed, Monitor, Laptop, PanelsTopLeft } from "lucide-react";
import { useState, type ReactNode } from "react";
import * as v from "valibot";

import { Choices } from "@/components/sheet";
import { Button } from "@/components/ui/button";

import { pcSteps } from "../chapters/files/chapter";
import { Hint, Next, Notice } from "../Frame";
import { ObjectRow } from "./Items";
import { FilePath, KitLink } from "./Kit";

export const device = v.picklist(["Windows", "Mac", "screen"]);
export type Device = v.InferOutput<typeof device>;
type OS = Exclude<Device, "screen">;

export type PcStep = (typeof pcSteps)[number];

export function Shortcut({ os, letter }: { os: OS; letter: string }) {
  return (
    <span className="shortcut">
      <kbd>{os === "Windows" ? "Ctrl" : "⌘"}</kbd> ＋ <kbd>{letter}</kbd>
    </span>
  );
}

export function SelectDevice({ select }: { select: (os: Device) => void }) {
  return (
    <>
      <h2>{m.part1_device_title()}</h2>
      <p>{m.part1_device_intro()}</p>
      <Choices>
        <Button variant="secondary" onClick={() => select("Windows")}>
          <Monitor aria-hidden size={20} />
          Windows
        </Button>
        <Button variant="secondary" onClick={() => select("Mac")}>
          <Laptop aria-hidden size={20} />
          Mac
        </Button>
      </Choices>
      <Button onClick={() => select("screen")}>
        <PanelsTopLeft aria-hidden size={20} />
        {m.part1_device_screen()}
      </Button>
      <small>{m.part1_device_note()}</small>
      <Hint title={m.part1_device_mobile_hint_title()}>
        {m.part1_device_mobile_hint_body()}
        <p className="url">{location.origin}/learn/files</p>
      </Hint>
    </>
  );
}

function DownloadPractice({ next }: { next: () => void }) {
  const [requested, request] = useState(false);
  return (
    <>
      <h2>{m.part1_download_title()}</h2>
      <p>
        {m.part1_download_intro_before()}
        <strong>{m.part1_download_intro_term()}</strong>
        {m.part1_download_intro_after()}
      </p>
      <KitLink primary={!requested} onDownload={() => request(true)} />
      {requested && <Notice>{m.part1_download_notice()}</Notice>}
      {requested ? (
        <Next onClick={next}>{m.part1_download_next()}</Next>
      ) : (
        <Button variant="secondary" onClick={next}>
          {m.part1_download_already()}
        </Button>
      )}
      <small>{m.part1_download_note()}</small>
    </>
  );
}

export function PcGuide({
  os,
  step,
  go,
  finished,
  alternative,
}: {
  os: OS;
  step: PcStep;
  go: (s: PcStep) => void;
  finished: () => void;
  alternative: () => void;
}) {
  const windows = os === "Windows";
  const explorer = windows ? m.part1_pc_explorer_windows() : m.part1_pc_explorer_mac();
  const editor = windows ? m.part1_pc_editor_windows() : m.part1_pc_editor_mac();
  const key = windows ? m.part1_pc_key_windows() : m.part1_pc_key_mac();
  const enter = windows ? "Enter" : "return";
  function action(letter: string, title: string) {
    return (
      <div className="key-action">
        <b>{title}</b>
        <Shortcut os={os} letter={letter} />
      </div>
    );
  }
  function page(): ReactNode {
    switch (step) {
      case "receive":
        return <DownloadPractice next={() => go("unpack")} />;
      case "unpack":
        return (
          <>
            <h2>{m.part1_pc_unpack_title()}</h2>
            <p>
              {windows ? m.part1_pc_unpack_icon_windows() : m.part1_pc_unpack_icon_mac()}
              {m.part1_pc_unpack_open_before()}
              <strong>{explorer}</strong>
              {m.part1_pc_unpack_open_after()}
            </p>
            <ObjectRow>
              <FolderClosed size={35} aria-hidden />
              <span>
                {m.part1_pc_unpack_folder_before()}
                <strong>{m.part1_kit_folder_name()}</strong>
                {m.part1_pc_unpack_folder_after()}
              </span>
            </ObjectRow>
            <Hint title={m.part1_pc_unpack_hint_title()}>
              {m.part1_pc_unpack_hint_body()}
              <KitLink />
            </Hint>
            <Next onClick={() => go("find")}>{m.part1_pc_unpack_next()}</Next>
          </>
        );
      case "find":
        return (
          <>
            <h2>{m.part1_pc_find_title()}</h2>
            <p>{m.part1_pc_find_zip_note()}</p>
            <p>{windows ? m.part1_pc_find_extract_windows() : m.part1_pc_find_extract_mac()}</p>
            <div className="directory">
              <FilePath place={m.part1_folder_sample()} />
              <FilePath place={m.part1_folder_practice()} />
            </div>
            <Hint title={m.part1_pc_find_hint_title()}>{m.part1_pc_find_hint_body()}</Hint>
            <Next onClick={() => go("copy")}>{m.part1_pc_find_next()}</Next>
          </>
        );
      case "copy":
        return (
          <>
            <h2>{m.part1_pc_copy_title()}</h2>
            <p>
              {m.part1_pc_copy_body_1()}
              <strong>{m.part1_pc_copy_term_double_click()}</strong>
              {m.part1_pc_copy_body_2()}
              <strong>{m.part1_pc_copy_term_once()}</strong>
              {m.part1_pc_copy_body_3()}
            </p>
            <FilePath place={m.part1_folder_sample()} file={m.part1_file_items()} />
            {action("C", m.part1_action_copy())}
            <p>{m.part1_pc_copy_shortcut_note({ key })}</p>
            <Hint title={m.part1_pc_copy_hint_title()}>{m.part1_pc_copy_hint_body()}</Hint>
            <Next onClick={() => go("paste")}>{m.part1_pc_copy_next()}</Next>
          </>
        );
      case "paste":
        return (
          <>
            <h2>{m.part1_pc_paste_title()}</h2>
            <p>{m.part1_pc_paste_body({ explorer })}</p>
            {action("V", m.part1_action_paste())}
            <p>{m.part1_pc_paste_done_note()}</p>
            <Hint title={m.part1_pc_paste_hint_title()}>{m.part1_pc_paste_hint_body()}</Hint>
            <Next onClick={() => go("open")}>{m.part1_pc_paste_next()}</Next>
          </>
        );
      case "open":
        return (
          <>
            <h2>{m.part1_pc_open_title()}</h2>
            <p>
              {m.part1_pc_open_path_before()}
              <strong>{m.part1_pc_open_path_term()}</strong>
              {m.part1_pc_open_path_after()}
            </p>
            <FilePath place={m.part1_folder_practice()} file={m.part1_file_items()} />
            <p>{m.part1_pc_open_body({ editor })}</p>
            <Hint title={m.part1_pc_open_hint_title()}>{m.part1_pc_open_hint_body()}</Hint>
            <Next onClick={() => go("type")}>{m.part1_pc_open_next()}</Next>
          </>
        );
      case "type":
        return (
          <>
            <h2>{m.part1_pc_type_title()}</h2>
            <p>{m.part1_pc_type_cursor_note()}</p>
            <div className="file-text">
              {m.part1_item_key()}
              <br />
              {m.part1_item_wallet()}
              <br />
              <span className="cursor" aria-hidden />
              {m.part1_item_umbrella()}
            </div>
            <p>
              {m.part1_pc_type_input_before()} <kbd>a</kbd> <kbd>o</kbd> <kbd>i</kbd>{" "}
              {m.part1_pc_type_input_after({ enter })}
            </p>
            <Hint title={m.part1_pc_type_hint_title()}>
              {m.part1_pc_type_hint_before_shortcut()} <Shortcut os={os} letter="Z" />{" "}
              {m.part1_pc_type_hint_after_shortcut()}
              {windows ? m.part1_pc_type_hint_ime_windows() : m.part1_pc_type_hint_ime_mac()}
              {m.part1_pc_type_hint_kana()}
            </Hint>
            <Next onClick={() => go("undo")}>{m.part1_pc_type_next()}</Next>
          </>
        );
      case "undo":
        return (
          <>
            <h2>{m.part1_pc_undo_title()}</h2>
            {action("Z", m.part1_action_undo())}
            <p>{m.part1_pc_undo_body()}</p>
            <Hint title={m.part1_pc_undo_hint_title()}>{m.part1_pc_undo_hint_body()}</Hint>
            <Next onClick={() => go("save")}>{m.part1_pc_undo_next()}</Next>
          </>
        );
      case "save":
        return (
          <>
            <h2>{m.part1_pc_save_title()}</h2>
            <div className="file-text">
              {m.part1_item_key()}
              <br />
              {m.part1_item_wallet()}
              <br />
              {m.part1_item_blue_umbrella()}
            </div>
            {action("S", m.part1_action_save())}
            <p>
              {m.part1_pc_save_body_before()}
              <strong>{m.part1_action_save()}</strong>
              {m.part1_pc_save_body_after()}
            </p>
            <Hint title={m.part1_pc_save_hint_title()}>{m.part1_pc_save_hint_body()}</Hint>
            <Next onClick={() => go("check")}>{m.part1_pc_save_next()}</Next>
          </>
        );
      case "check":
        return (
          <>
            <h2>{m.part1_pc_check_title()}</h2>
            <p>{m.part1_pc_check_body({ explorer })}</p>
            <div className="directory">
              <FilePath place={m.part1_folder_sample()} file={m.part1_file_items()} />
              <FilePath place={m.part1_folder_practice()} file={m.part1_file_items()} />
            </div>
            <p>{m.part1_pc_check_question()}</p>
            <Next onClick={finished}>{m.part1_pc_check_next()}</Next>
          </>
        );
      default:
        return step satisfies never;
    }
  }
  return (
    <>
      <div className="self-start rounded-tag bg-tag px-2 py-tag-y text-tag-size font-semibold text-tag-foreground">
        {m.part1_pc_os_badge({ os })}
      </div>
      {page()}
      <Hint title={m.part1_pc_stuck_hint_title()}>
        {m.part1_pc_stuck_hint_body()}
        <Button variant="text" onClick={alternative}>
          {m.part1_pc_switch_to_screen()}
        </Button>
      </Hint>
    </>
  );
}
