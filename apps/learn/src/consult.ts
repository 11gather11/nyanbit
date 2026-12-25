import { readCode } from "./condition.ts";

export type Ask = { kind: "tomorrow" | "packed"; text: string };

export const MAX_TEXT = 240;
/** 相談文だけでは決められない、というAIの返事 */
export const UNSURE = "unsure";

const kinds: Record<
  Ask["kind"],
  { instruction: string; read: (reply: string) => string | undefined }
> = {
  tomorrow: {
    instruction: [
      "持ち物メモの品は item です。item.name は品名、item.when は「毎日」か「今日だけ」です。",
      "相談文を読み、明日の持ち物に出す品の条件を、JavaScriptの式一つで書いてください。",
      "使えるのは item.name、item.when、===、!==、&&、||、かっこ、'' で囲んだ文字だけです。",
      "例えば、品名が「水筒」の品だけを出す条件は item.name === '水筒' です。",
      "相談文に書かれていないことを補わないでください。条件を決められないときは unsure と書いてください。",
      "返事は式か unsure だけにしてください。説明は付けないでください。",
    ].join("\n"),
    read: readCode,
  },
  packed: {
    instruction: [
      "持ち物メモの品には「品名」と「かばんに入れた印」があります。「残り」には印のない品、「全部」には記録のあるすべての品が出ます。",
      "相談文を読み、かばんに入れた品の扱いを、次から一つ選んでください。",
      "hide: 「残り」から隠し、「全部」には印を付けて残す",
      "delete: 品の記録ごと消し、「全部」にも出さない",
      "unsure: 相談文からは決められない、またはどれにも当てはまらない",
      "返事は、選んだ英単語一つだけにしてください。説明や記号は付けないでください。",
    ].join("\n"),
    read: (reply) => ["hide", "delete"].find((rule) => rule === reply),
  },
};

export const instruction = (kind: Ask["kind"]) => kinds[kind].instruction;

/** AIの返事のうち、教材で試せるものだけを通す */
export function readAnswer(kind: Ask["kind"], reply: string): string | undefined {
  const text = reply.trim();
  return text === UNSURE ? UNSURE : kinds[kind].read(text);
}

export function isKind(value: unknown): value is Ask["kind"] {
  return typeof value === "string" && Object.hasOwn(kinds, value);
}
