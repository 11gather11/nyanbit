import { useEffect } from "react";
import * as v from "valibot";

import { isStop } from "./route";
import { save, useSaved } from "./saved";

const place = "last";
const schema = v.pipe(
  v.string(),
  v.parseJson(),
  v.object({ url: v.pipe(v.string(), v.startsWith("/docs/")), title: v.string() }),
);

/** 最後に開いた教材のページ。初めて来た人なら undefined */
export function useLast() {
  const { success, output } = v.safeParse(schema, useSaved(place));
  return success ? output : undefined;
}

export function useRememberLast(url: string, title: string) {
  useEffect(() => {
    if (isStop(url)) save(place, JSON.stringify({ url, title }));
  }, [url, title]);
}

/** 覚えていたページがなくなっていたら忘れる。「続きから」が、いつまでもないページを開くのを防ぐ */
export function useForgetMissing(url: string) {
  const last = useLast();
  useEffect(() => {
    if (last?.url === url) save(place, null);
  }, [last?.url, url]);
}
