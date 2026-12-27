import { m } from "$paraglide/messages";

import { adviseOn, type Advice } from "./advice";

const advice: Record<Advice, () => string> = {
  name: m.docs_play_advice_name,
  symbol: m.docs_play_advice_symbol,
  part: m.docs_play_advice_part,
  other: m.docs_play_advice_other,
};

/** エラーの文を、次に見る所の案内に変える */
export const explain = (mistake: string) => advice[adviseOn(mistake)]();
