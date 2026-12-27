import { m } from "$paraglide/messages";
import type { ReactNode } from "react";
import * as v from "valibot";

import { Answer } from "@/components/answer";
import { SheetTitle } from "@/components/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { Frame, Hint, NextChapter } from "../../Frame";
import { device, PcGuide, SelectDevice, type PcStep } from "../../part1/Computer";
import { CopyPractice, OpenBoth, TypePractice, original } from "../../part1/Kit";
import { FirstLook, PackingTest } from "../../part1/Packing";
import { useChapter } from "../../progress";
import { chapter, pcSteps } from "./chapter";
import { TabPractice } from "./Tabs";

const guesses = ["財布", "財布と傘", "まだ分からない"] as const;
const state = v.strictObject({
  os: device,
  stored: v.picklist(["傘", "青い傘"]),
  guess: v.picklist(guesses),
});
const initial: v.InferOutput<typeof state> = {
  os: "screen",
  stored: "傘",
  guess: "まだ分からない",
};

const guessLabels: Record<(typeof guesses)[number], () => string> = {
  財布: m.ch2_guess_option_wallet,
  財布と傘: m.ch2_guess_option_wallet_and_umbrella,
  まだ分からない: m.ch2_guess_option_unsure,
};

const pc: Record<PcStep, [() => string, () => string]> = {
  receive: [m.ch2_pc_receive_title, m.ch2_pc_receive_intro],
  unpack: [m.ch2_pc_unpack_title, m.ch2_pc_unpack_intro],
  find: [m.ch2_pc_find_title, m.ch2_pc_find_intro],
  copy: [m.ch2_pc_copy_title, m.ch2_pc_copy_intro],
  paste: [m.ch2_pc_paste_title, m.ch2_pc_paste_intro],
  open: [m.ch2_pc_open_title, m.ch2_pc_open_intro],
  type: [m.ch2_pc_type_title, m.ch2_pc_type_intro],
  undo: [m.ch2_pc_undo_title, m.ch2_pc_undo_intro],
  save: [m.ch2_pc_save_title, m.ch2_pc_save_intro],
  check: [m.ch2_pc_check_title, m.ch2_pc_check_intro],
};

export default function Files() {
  const nav = useChapter(chapter, state, initial);
  const { go, step, data } = nav;
  const simulated = data.os === "screen";
  function scene(stage: number, title: ReactNode, intro: ReactNode, content: ReactNode) {
    return (
      <Frame nav={nav} stage={stage} title={title} intro={intro}>
        {content}
      </Frame>
    );
  }
  switch (step) {
    case "start":
      return scene(
        1,
        <>
          {m.ch2_start_title_lead()}
          <br />
          <mark>{m.ch2_start_title_mark()}</mark>
        </>,
        <>
          {m.ch2_start_intro_line1()}
          <br />
          {m.ch2_start_intro_line2()}
        </>,
        <FirstLook done={() => go("device")} />,
      );
    case "device":
      return scene(
        1,
        <>
          {m.ch2_device_title_lead()}
          <br />
          <mark>{m.ch2_device_title_mark()}</mark>
        </>,
        <>{m.ch2_device_intro()}</>,
        <>
          <SelectDevice
            select={(os) => go(os === "screen" ? "folders" : "receive", { os, stored: "傘" })}
          />
          <Hint title={m.ch2_device_hint_title()}>{m.ch2_device_hint_body()}</Hint>
        </>,
      );
    case "folders":
      return scene(
        2,
        <>
          {m.ch2_folders_title_lead()}
          <br />
          <mark>{m.ch2_folders_title_mark()}</mark>
        </>,
        <>
          {m.ch2_folders_intro_part1()}
          <strong>{m.ch2_folders_intro_term_file()}</strong>
          {m.ch2_folders_intro_part2()}
          <strong>{m.ch2_folders_intro_term_folder()}</strong>
          {m.ch2_folders_intro_part3()}
        </>,
        <CopyPractice done={() => go("editor", { stored: "傘" })} />,
      );
    case "editor":
      return scene(
        3,
        <>
          {m.ch2_editor_title_lead()}
          <br />
          <mark>{m.ch2_editor_title_mark()}</mark>
        </>,
        <>
          {m.ch2_editor_intro_line1()}
          <br />
          {m.ch2_editor_intro_line2()}
        </>,
        <TypePractice
          done={(text) => go("again", { stored: v.parse(state.entries.stored, text) })}
        />,
      );
    case "again":
      return scene(
        3,
        <>
          {m.ch2_again_title_lead()}
          <br />
          <mark>{m.ch2_again_title_mark()}</mark>
        </>,
        <>{m.ch2_again_intro()}</>,
        <OpenBoth
          copy={original.map((line) => (line === "傘" ? data.stored : line))}
          done={() => go("paths")}
        />,
      );
    case "paths":
      return scene(
        3,
        <>
          {m.ch2_paths_title_lead()}
          <br />
          <mark>{m.ch2_paths_title_mark()}</mark>
        </>,
        <>
          {m.ch2_paths_intro_before()}
          <strong>{m.ch2_paths_intro_term()}</strong>
          {m.ch2_paths_intro_after()}
        </>,
        <>
          <SheetTitle>
            <h2>{m.ch2_paths_heading()}</h2>
            <Badge>{simulated ? m.ch2_paths_badge_screen() : m.ch2_paths_badge_pc()}</Badge>
          </SheetTitle>
          <Answer
            answers={{
              [m.ch2_paths_choice_sample()]: m.ch2_paths_feedback_sample(),
              [m.ch2_paths_choice_practice()]: null,
              [m.ch2_paths_choice_both_or_neither()]: m.ch2_paths_feedback_both_or_neither(),
            }}
            explain={m.ch2_paths_explain()}
            action={m.ch2_paths_action()}
            done={() => go("names")}
          />
          <Button variant="text" onClick={() => go(simulated ? "again" : "check")}>
            {m.ch2_paths_review_button()}
          </Button>
          <Hint title={m.ch2_paths_hint_title()}>
            {m.ch2_paths_hint_body()}
            <Button variant="text" onClick={() => go("device")}>
              {m.ch2_retry_device_button()}
            </Button>
          </Hint>
        </>,
      );
    case "names":
      return scene(
        3,
        <>
          {m.ch2_names_title_lead()}
          <br />
          <mark>{m.ch2_names_title_mark()}</mark>
        </>,
        <>{m.ch2_names_intro()}</>,
        <>
          <h2>{m.ch2_names_file_heading()}</h2>
          <div className="file-text">
            {m.ch2_names_file_line1()}
            <br />
            {m.ch2_names_file_line2()}
            <br />
            {m.ch2_names_file_line3()}
          </div>
          <Answer
            answers={{
              [m.ch2_names_choice_known()]: m.ch2_names_feedback_known(),
              [m.ch2_names_choice_unknown()]: null,
            }}
            explain={m.ch2_names_explain()}
            action={m.ch2_names_action()}
            done={() => go("tabs")}
          />
        </>,
      );
    case "tabs":
      return scene(
        4,
        <>
          {m.ch2_tabs_title_lead()}
          <br />
          <mark>{m.ch2_tabs_title_mark()}</mark>
        </>,
        <>
          {m.ch2_tabs_scene_intro_before()}
          <strong>{m.ch2_tabs_scene_intro_term()}</strong>
          {m.ch2_tabs_scene_intro_after()}
        </>,
        <TabPractice done={() => go("guess")} />,
      );
    case "guess":
      return scene(
        4,
        <>
          {m.ch2_guess_title_lead()}
          <br />
          <mark>{m.ch2_guess_title_mark()}</mark>
        </>,
        <>{m.ch2_guess_intro()}</>,
        <>
          <h2>{m.ch2_guess_heading()}</h2>
          <p>{m.ch2_guess_prompt()}</p>
          {guesses.map((name) => (
            <Button variant="secondary" key={name} onClick={() => go("mark", { guess: name })}>
              {guessLabels[name]()}
            </Button>
          ))}
        </>,
      );
    case "mark":
      return scene(
        4,
        <>
          {m.ch2_mark_title_lead()}
          <br />
          <mark>{m.ch2_mark_title_mark()}</mark>
        </>,
        <>
          {m.ch2_mark_intro_line1()}
          <br />
          {m.ch2_mark_intro_guess({ guess: guessLabels[data.guess]() })}
        </>,
        <PackingTest done={() => go("address")} />,
      );
    case "address":
      return scene(
        4,
        <>
          {m.ch2_address_title_lead()}
          <br />
          <mark>{m.ch2_address_title_mark()}</mark>
        </>,
        <>{m.ch2_address_intro()}</>,
        <>
          <h2>{m.ch2_address_heading()}</h2>
          <Answer
            answers={{
              [m.ch2_address_choice_url()]: m.ch2_address_feedback_url(),
              [m.ch2_address_choice_practice()]: null,
            }}
            explain={m.ch2_address_explain()}
            action={m.ch2_address_action()}
            done={() => go("sync")}
          />
          <Hint title={m.ch2_address_hint_title()}>{m.ch2_address_hint_body()}</Hint>
        </>,
      );
    case "sync":
      return scene(
        4,
        <>
          {m.ch2_sync_title_lead()}
          <br />
          <mark>{m.ch2_sync_title_mark()}</mark>
        </>,
        <>
          {m.ch2_sync_intro_part1()}
          <strong>{m.ch2_sync_intro_term_cloud()}</strong>
          {m.ch2_sync_intro_part2()}
          <strong>{m.ch2_sync_intro_term_sync()}</strong>
          {m.ch2_sync_intro_part3()}
        </>,
        <>
          <h2>{m.ch2_sync_heading()}</h2>
          <Answer
            answers={{
              [m.ch2_sync_choice_same()]: m.ch2_sync_feedback_same(),
              [m.ch2_sync_choice_copy()]: null,
            }}
            explain={m.ch2_sync_explain()}
            action={m.ch2_sync_action()}
            done={() => go("end")}
          />
        </>,
      );
    case "end":
      return scene(
        4,
        <>
          {m.ch2_end_title_lead()}
          <br />
          <mark>{m.ch2_end_title_mark()}</mark>
        </>,
        <>{m.ch2_end_intro()}</>,
        <>
          <h2>{simulated ? m.ch2_end_heading_screen() : m.ch2_end_heading_pc()}</h2>
          <p>{simulated ? m.ch2_end_body_screen() : m.ch2_end_body_pc()}</p>
          <p>
            {m.ch2_end_next_before()}
            <strong>{m.ch2_end_next_file()}</strong>
            {m.ch2_end_next_after()}
          </p>
          <NextChapter id="request" />
          <Button variant="secondary" onClick={() => go("device")}>
            {m.ch2_retry_device_button()}
          </Button>
        </>,
      );
    case "receive":
    case "unpack":
    case "find":
    case "copy":
    case "paste":
    case "open":
    case "type":
    case "undo":
    case "save":
    case "check": {
      const [title, intro] = pc[step];
      return scene(
        pcSteps.indexOf(step) < 5 ? 2 : 3,
        title(),
        intro(),
        <PcGuide
          os={data.os === "Mac" ? "Mac" : "Windows"}
          step={step}
          go={go}
          finished={() => go("paths")}
          alternative={() => go("device")}
        />,
      );
    }
  }
}
