import { readCode } from "./condition.ts";

export const MAX_TEXT = 240;
/** 相談文だけでは決められない、というAIの返事 */
export const UNSURE = "unsure";

/** 相談文と一緒にAIへ送る指示。送る前に、本人が画面で全文を読める */
export const instruction = [
  "持ち物メモの品は item です。item.name は品名、item.when は「毎日」か「今日だけ」です。",
  "相談文を読み、明日の持ち物に出す品の条件を、JavaScriptの式一つで書いてください。",
  "使えるのは item.name、item.when、===、!==、&&、||、かっこ、'' で囲んだ文字だけです。",
  "例えば、品名が「水筒」の品だけを出す条件は item.name === '水筒' です。",
  "相談文に書かれていないことを補わないでください。条件を決められないときは unsure と書いてください。",
  "返事は式か unsure だけにしてください。説明は付けないでください。",
].join("\n");

/** AIの返事のうち、教材で試せるものだけを通す */
export function readAnswer(reply: string): string | undefined {
  const text = reply.trim();
  return text === UNSURE ? UNSURE : readCode(text);
}
