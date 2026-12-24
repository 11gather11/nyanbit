import { chapter as files } from "./chapters/files/chapter";
import { chapter as request } from "./chapters/request/chapter";
import { chapter as tomorrow } from "./chapters/tomorrow/chapter";
export const lessonPath = "/learn/$chapter/{-$scene}";
export const parts = [{ number: 1, title: "持ち物メモを直す" }] as const;

export const chapters = [tomorrow, files, request] as const;
export type Chapter = (typeof chapters)[number]["id"];
export function partOf(id: Chapter) {
  const part = chapters.find((chapter) => chapter.id === id)?.part;
  return parts.find((item) => item.number === part) ?? parts[0];
}

export const addressKey = "nyanbit:learn:last";
export const progressKey = (id: Chapter) => "nyanbit:learn:v1:" + id;

function findChapter(value: unknown): Chapter | undefined {
  return chapters.find((chapter) => chapter.id === value)?.id;
}

export function startAt() {
  try {
    return findChapter(localStorage.getItem(addressKey)) ?? "tomorrow";
  } catch {
    return "tomorrow";
  }
}
