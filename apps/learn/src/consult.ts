export type Ask = { kind: "tomorrow" | "packed"; text: string };

export type Rule = "daily" | "exceptBook" | "pair" | "all" | "hide" | "delete" | "unsure";

export const MAX_TEXT = 240;

const memo = {
  tomorrow: {
    format:
      "持ち物メモの品には「品名」と「いつ持っていくか」があります。「いつ持っていくか」は「毎日」か「今日だけ」です。",
    question: "相談文を読み、明日の一覧に出す品の決まりを、次から一つ選んでください。",
    rules: {
      daily: "「毎日」の品だけを出す",
      exceptBook: "品名が「本」の品だけを除き、ほかは出す",
      pair: "品名が「鍵」と「財布」の品だけを出す",
      all: "すべての品を出す",
      unsure: "相談文からは決められない、またはどれにも当てはまらない",
    },
  },
  packed: {
    format:
      "持ち物メモの品には「品名」と「かばんに入れた印」があります。「残り」には印のない品、「全部」には記録のあるすべての品が出ます。",
    question: "相談文を読み、かばんに入れた品の扱いを、次から一つ選んでください。",
    rules: {
      hide: "「残り」から隠し、「全部」には印を付けて残す",
      delete: "品の記録ごと消し、「全部」にも出さない",
      unsure: "相談文からは決められない、またはどれにも当てはまらない",
    },
  },
} satisfies Record<
  Ask["kind"],
  { format: string; question: string; rules: Partial<Record<Rule, string>> }
>;

export function instruction(kind: Ask["kind"]): string {
  const { format, question, rules } = memo[kind];
  return [
    format,
    question,
    ...Object.entries(rules).map(([rule, meaning]) => `${rule}: ${meaning}`),
    "返事は、選んだ英単語一つだけにしてください。説明や記号は付けないでください。",
  ].join("\n");
}

export function isKind(value: unknown): value is Ask["kind"] {
  return typeof value === "string" && Object.hasOwn(memo, value);
}

export function isRuleFor(kind: Ask["kind"], value: string): value is Rule {
  return Object.hasOwn(memo[kind].rules, value);
}
