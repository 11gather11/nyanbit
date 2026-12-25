import { m } from "$paraglide/messages";
import { lazy } from "react";
const pages = [
  "start",
  "interview",
  "dialogue",
  "where",
  "edit",
  "compose",
  "read",
  "check",
  "problem",
  "trial",
  "inspect",
  "choose",
  "rules",
  "remove",
  "report",
  "photo",
  "hide",
  "removeOne",
  "end",
] as const;
export const chapter = {
  id: "request",
  pages,
  part: 1,
  title: m.ch3_title(),
  goal: m.ch3_goal(),
  stages: [m.ch3_stage_1(), m.ch3_stage_2(), m.ch3_stage_3(), m.ch3_stage_4()],
  component: lazy(() => import("./Lesson")),
} as const;
