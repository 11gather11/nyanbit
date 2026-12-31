import { useSyncExternalStore } from "react";

/** ブラウザが残せなかった値。開いている間はここから読む。消したものは null */
const unsaved = new Map<string, string | null>();
const readers = new Set<() => void>();
const keyOf = (place: string) => `tsukurimichi:${place}`;

function read(place: string) {
  const held = unsaved.get(place);
  if (held !== undefined) return held;
  try {
    return localStorage.getItem(keyOf(place));
  } catch {
    return null;
  }
}

/** このブラウザに残す。null なら消す */
export function save(place: string, text: string | null) {
  try {
    if (text === null) localStorage.removeItem(keyOf(place));
    else localStorage.setItem(keyOf(place), text);
    unsaved.delete(place);
  } catch {
    unsaved.set(place, text);
  }
  for (const reader of readers) reader();
}

function listen(reader: () => void) {
  readers.add(reader);
  // 同じページを2つのタブで開いたとき、古いほうで上書きしないように、ほかのタブの変更も受け取る
  window.addEventListener("storage", reader);
  return () => {
    readers.delete(reader);
    window.removeEventListener("storage", reader);
  };
}

/** 残してある文字。何もなければ null、サーバーで作った画面を引き継ぐ間は undefined */
export const useSaved = (place: string) =>
  useSyncExternalStore(
    listen,
    () => read(place),
    () => undefined,
  );
