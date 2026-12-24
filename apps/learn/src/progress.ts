import { useNavigate, useParams, useRouter, useLocation } from "@tanstack/react-router";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import * as v from "valibot";

import { lessonPath, addressKey, type Chapter, progressKey } from "./course";

declare module "@tanstack/react-router" {
  interface HistoryState {
    previousLesson?: string;
  }
}

type Mode = "local" | "memory" | "conflict" | "invalid";

type Snapshot<T> = { data: T; raw: string | null; mode: Mode };
const unsaved = new Map<string, Snapshot<unknown>>();

function restore<T>(
  key: string,
  schema: v.GenericSchema<unknown, T>,
  initial: T,
  isRetired: (record: unknown) => boolean,
): Snapshot<T> {
  const local = unsaved.get(key);
  if (local) return { ...local, data: v.parse(schema, local.data) };
  let raw: string | null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return { data: initial, raw: null, mode: "memory" };
  }
  if (raw === null) return { data: initial, raw, mode: "local" };
  try {
    const record: unknown = JSON.parse(raw);
    if (isRetired(record)) return { data: initial, raw, mode: "local" };
    return { data: v.parse(schema, record), raw, mode: "local" };
  } catch {
    return { data: initial, raw, mode: "invalid" };
  }
}

export function useChapter<S extends string, T extends object>(
  {
    id,
    pages,
    retired = [],
  }: { id: Chapter; pages: readonly [S, ...S[]]; retired?: readonly string[] },
  schema: v.GenericSchema<unknown, T>,
  initial: T,
) {
  const key = progressKey(id);
  const { scene } = useParams({ from: lessonPath });
  const navigate = useNavigate({ from: lessonPath });
  const router = useRouter();
  const previousLesson = useLocation({ select: (loc) => loc.state.previousLesson });
  const first = { path: [pages[0]], data: initial, at: pages[0] };
  const [snapshot, setSnapshot] = useState(() =>
    restore(
      key,
      v.strictObject({
        path: v.pipe(
          v.array(v.picklist(pages)),
          v.minLength(1),
          v.maxLength(pages.length),
          v.check((path) => path[0] === pages[0] && new Set(path).size === path.length),
        ),
        data: schema,
        at: v.optional(v.picklist(pages)),
      }),
      first,
      (record) =>
        v.is(v.object({ path: v.array(v.string()) }), record) &&
        retired.some((page) => page === record.path[0]),
    ),
  );
  const current = useRef(snapshot);
  const { data, path } = snapshot.data;
  const saved = path.find((p) => p === snapshot.data.at) ?? path.at(-1) ?? pages[0];
  const step = path.find((p) => p === scene) ?? saved;
  const index = path.indexOf(step);
  const prior = path[index - 1];

  function write(next: typeof first, replace = false) {
    let { raw, mode } = current.current;
    if (mode === "local" || replace) {
      try {
        const stored = localStorage.getItem(key);
        const encoded = JSON.stringify(next);
        if (!replace && stored !== raw && stored !== encoded) mode = "conflict";
        else {
          localStorage.setItem(key, encoded);
          raw = encoded;
          mode = "local";
        }
      } catch {
        mode = "memory";
      }
    }
    current.current = { data: next, raw, mode };
    if (mode === "local") unsaved.delete(key);
    else unsaved.set(key, current.current);
    setSnapshot(current.current);
  }

  const rememberScene = useEffectEvent(() => {
    if (current.current.data.at !== step) write({ ...current.current.data, at: step });
  });

  useLayoutEffect(() => {
    if (step !== scene) {
      void navigate({ to: lessonPath, params: { chapter: id, scene: step }, replace: true });
    } else {
      rememberScene();
    }
  }, [scene, step, id, navigate]);

  useEffect(() => {
    try {
      localStorage.setItem(addressKey, id);
    } catch {}
    function onOtherTab(e: StorageEvent) {
      if (e.key !== key && e.key !== null) return;
      const value = current.current;
      if (value.mode === "local" && value.raw !== e.newValue) {
        current.current = { ...value, mode: "conflict" };
        unsaved.set(key, current.current);
        setSnapshot(current.current);
      }
    }
    window.addEventListener("storage", onOtherTab);
    return () => window.removeEventListener("storage", onOtherTab);
  }, [id, key]);

  function change(patch: Partial<T>) {
    const previous = current.current.data;
    write({
      path: previous.path.slice(0, index + 1),
      at: step,
      data: { ...previous.data, ...patch },
    });
  }
  function go(target: S, patch?: Partial<T>) {
    const previous = current.current.data;
    const position = pages.indexOf(target);
    const visited = [
      ...previous.path.slice(0, index + 1).filter((page) => pages.indexOf(page) < position),
      target,
    ];
    write({ path: visited, data: { ...previous.data, ...patch }, at: target });
    void navigate({
      to: lessonPath,
      params: { chapter: id, scene: target },
      state: { previousLesson: id + "/" + step },
    });
  }
  function back() {
    if (!prior) return;
    if (previousLesson === id + "/" + prior) router.history.back();
    else void navigate({ to: lessonPath, params: { chapter: id, scene: prior }, replace: true });
  }
  function restart() {
    write(first, true);
    void navigate({ to: lessonPath, params: { chapter: id, scene: pages[0] }, replace: true });
  }
  return {
    id,
    step,
    data,
    change,
    go,
    mode: snapshot.mode,
    back: prior ? back : undefined,
    restart,
    saveHere: () => write({ ...current.current.data, at: step }, true),
  };
}
export type Navigation = Pick<
  ReturnType<typeof useChapter>,
  "id" | "step" | "mode" | "back" | "restart" | "saveHere"
>;
