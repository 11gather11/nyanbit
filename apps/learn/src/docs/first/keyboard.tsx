import { m } from "$paraglide/messages";
import * as v from "valibot";

import { Choices, Practice } from "../practice";
import { save, useSaved } from "../saved";

const kinds = ["jis", "us"] as const;
/** jis は「英数」と「かな」があるキーボード、us はないキーボード */
export type Kind = (typeof kinds)[number];

const place = "keyboard";
const schema = v.fallback(v.picklist(kinds), "jis");

export const useKeyboard = () => v.parse(schema, useSaved(place));

/** どちらのキーボードかを選んでもらう。選ぶと、どのページの絵と案内も替わる */
export function KeyboardChoice() {
  const kind = useKeyboard();
  return (
    <Practice label={m.first_keyboard_choose()}>
      <div className="p-4">
        <Choices
          choose={(chosen) => save(place, chosen)}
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
