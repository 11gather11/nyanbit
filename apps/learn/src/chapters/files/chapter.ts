import { m } from "$paraglide/messages";
import { lazy } from "react";
export const pcSteps = [
  "receive",
  "unpack",
  "find",
  "copy",
  "paste",
  "open",
  "type",
  "undo",
  "save",
  "check",
] as const;
const pages = [
  "start",
  "device",
  ...pcSteps,
  "folders",
  "editor",
  "again",
  "paths",
  "names",
  "tabs",
  "guess",
  "mark",
  "address",
  "sync",
  "end",
] as const;
export const chapter = {
  id: "files",
  pages,
  part: 1,
  title: m.ch2_title(),
  goal: m.ch2_goal(),
  stages: [
    m.ch2_stage_memo(),
    m.ch2_stage_copy(),
    m.ch2_stage_save_open(),
    m.ch2_stage_check_mark(),
  ],
  component: lazy(() => import("./Lesson")),
} as const;
