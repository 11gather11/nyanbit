import { lazy } from "react";
const pages = [
  "start",
  "tools",
  "receive",
  "open",
  "script",
  "run",
  "browse",
  "address",
  "edit",
  "saved",
  "reload",
  "stop",
  "stale",
  "again",
  "end",
] as const;
export const chapter = {
  id: "run",
  pages,
  part: 2,
  title: "PCでアプリを動かす",
  goal: "VS Codeでメモのアプリを動かし、見出しを変えてから止めます。",
  stages: ["準備する", "動かす", "見出しを変える", "止めて確かめる"],
  component: lazy(() => import("./Lesson")),
} as const;
