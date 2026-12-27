import { m } from "$paraglide/messages";

import { chapter as files } from "./chapters/files/chapter";
import { chapter as request } from "./chapters/request/chapter";
import { chapter as run } from "./chapters/run/chapter";
import { chapter as tomorrow } from "./chapters/tomorrow/chapter";
export const lessonPath = "/learn/$chapter/{-$scene}";

export const chapters = [tomorrow, files, request, run] as const;
export type Chapter = (typeof chapters)[number]["id"];

/** 部の並び。planned は、まだ開けない章の題名 */
export const parts = [
  {
    number: 1,
    title: m.course_part1_title(),
    goal: m.course_part1_goal(),
    planned: [] as readonly string[],
  },
  {
    number: 2,
    title: m.course_part2_title(),
    goal: m.course_part2_goal(),
    planned: [
      m.course_part2_planned_1(),
      m.course_part2_planned_2(),
      m.course_part2_planned_3(),
    ] as readonly string[],
  },
  {
    number: 3,
    title: m.course_part3_title(),
    goal: m.course_part3_goal(),
    planned: [
      m.course_part3_planned_1(),
      m.course_part3_planned_2(),
      m.course_part3_planned_3(),
    ] as readonly string[],
  },
  {
    number: 4,
    title: m.course_part4_title(),
    goal: m.course_part4_goal(),
    planned: [
      m.course_part4_planned_1(),
      m.course_part4_planned_2(),
      m.course_part4_planned_3(),
      m.course_part4_planned_4(),
    ] as readonly string[],
  },
  {
    number: 5,
    title: m.course_part5_title(),
    goal: m.course_part5_goal(),
    planned: [
      m.course_part5_planned_1(),
      m.course_part5_planned_2(),
      m.course_part5_planned_3(),
      m.course_part5_planned_4(),
      m.course_part5_planned_5(),
    ] as readonly string[],
  },
  {
    number: 6,
    title: m.course_part6_title(),
    goal: m.course_part6_goal(),
    planned: [
      m.course_part6_planned_1(),
      m.course_part6_planned_2(),
      m.course_part6_planned_3(),
    ] as readonly string[],
  },
] as const;

export function partOf(id: Chapter) {
  const part = chapters.find((chapter) => chapter.id === id)?.part;
  return parts.find((item) => item.number === part) ?? parts[0];
}
export const chaptersIn = (part: number) => chapters.filter((chapter) => chapter.part === part);
export const chapterNumber = (id: Chapter) =>
  chapters.findIndex((chapter) => chapter.id === id) + 1;

export const addressKey = "nyanbit:learn:last";
export const progressKey = (id: Chapter) => "nyanbit:learn:v1:" + id;

/** このブラウザで最後に開いた章。まだ開いていないか、記録を読めないときは undefined */
export function lastOpened(): Chapter | undefined {
  try {
    const id = localStorage.getItem(addressKey);
    return chapters.find((chapter) => chapter.id === id)?.id;
  } catch {
    return undefined;
  }
}
