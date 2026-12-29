import { m } from "$paraglide/messages";
import { useSyncExternalStore } from "react";
import * as v from "valibot";

import { Choices, Practice } from "../practice";

const kinds = ["jis", "us"] as const;
/** jis は「英数」と「かな」があるキーボード、us はないキーボード */
export type Kind = (typeof kinds)[number];

const place = "tsukurimichi:keyboard";
const readers = new Set<() => void>();
/** 記録を止めているブラウザでも、開いている間は選んだほうを出す */
let chosen: Kind | undefined;

function read(): Kind {
  if (chosen) return chosen;
  try {
    chosen = v.parse(v.fallback(v.picklist(kinds), "jis"), localStorage.getItem(place));
  } catch {
    chosen = "jis";
  }
  return chosen;
}

function choose(kind: Kind) {
  chosen = kind;
  try {
    localStorage.setItem(place, kind);
  } catch {
    // 記録できなくても、この画面では切り替わる
  }
  for (const reader of readers) reader();
}

function listen(reader: () => void) {
  readers.add(reader);
  return () => void readers.delete(reader);
}

export const useKeyboard = () => useSyncExternalStore(listen, read, (): Kind => "jis");

/** どちらのキーボードかを選んでもらう。選ぶと、どのページの絵と案内も替わる */
export function KeyboardChoice() {
  const kind = useKeyboard();
  return (
    <Practice label={m.first_keyboard_choose()}>
      <div className="p-4">
        <Choices
          choose={choose}
          options={[
            { value: "jis", label: m.first_keyboard_jis() },
            { value: "us", label: m.first_keyboard_us() },
          ]}
          title={m.first_keyboard_choose()}
          value={kind}
        />
      </div>
    </Practice>
  );
}

/** キーボードによって違う言い方 */
export function Keys({ jis, us }: { jis: string; us: string }) {
  return useKeyboard() === "us" ? us : jis;
}
