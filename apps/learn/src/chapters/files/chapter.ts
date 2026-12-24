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
  title: "PCでファイルを扱う",
  goal: "元の持ち物はそのままに、コピーだけに傘の色を書き足します。",
  stages: ["メモの見方", "コピーする", "保存して開く", "印を確かめる"],
  component: lazy(() => import("./Lesson")),
} as const;
