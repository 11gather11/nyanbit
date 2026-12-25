import { m } from "$paraglide/messages";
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
  title: m.ch4_title(),
  goal: m.ch4_goal(),
  stages: [m.ch4_stage_prepare(), m.ch4_stage_run(), m.ch4_stage_edit(), m.ch4_stage_stop()],
  component: lazy(() => import("./Lesson")),
} as const;
