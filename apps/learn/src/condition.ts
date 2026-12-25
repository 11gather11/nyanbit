type Field = "name" | "when";
export type Condition =
  | { field: Field; equal: boolean; value: string }
  | { join: "&&" | "||"; parts: [Condition, ...Condition[]] };

const TOKEN = /\s*(item\.name|item\.when|[!=]==?|&&|\|\||[()]|'[^'\\\n]{1,20}'|"[^"\\\n]{1,20}")/y;
const MAX_CODE = 240;

/** AIの返事から、囲みや items.filter(...) を外した条件だけを取り出す */
function unwrap(reply: string) {
  const code = reply
    .trim()
    .replace(/^```\w*\n([\s\S]*?)\n?```$/, "$1")
    .trim()
    .replace(/;$/, "");
  return (/^items\.filter\(\s*(?:\(item\)|item)\s*=>([\s\S]*)\)$/.exec(code)?.[1] ?? code).trim();
}

function tokens(code: string): string[] | undefined {
  const found: string[] = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < code.length) {
    const token = TOKEN.exec(code)?.[1];
    if (token === undefined) return undefined;
    found.push(token);
  }
  return found;
}

/** 品名と「いつ使うか」を比べる条件だけを読む。ほかの書き方は動かさず undefined を返す */
export function parse(code: string): Condition | undefined {
  const found = tokens(code) ?? [];
  let at = 0;
  const take = () => found[at++];
  function skip(token: string) {
    if (found[at] !== token) return false;
    at++;
    return true;
  }

  function joined(join: "&&" | "||", next: () => Condition | undefined): Condition | undefined {
    const first = next();
    if (!first) return undefined;
    const parts: [Condition, ...Condition[]] = [first];
    while (skip(join)) {
      const part = next();
      if (!part) return undefined;
      parts.push(part);
    }
    return parts.length === 1 ? first : { join, parts };
  }
  const either = (): Condition | undefined => joined("||", () => joined("&&", single));
  function single(): Condition | undefined {
    if (skip("(")) {
      const inside = either();
      return skip(")") ? inside : undefined;
    }
    const start = take();
    const field = start === "item.name" ? "name" : start === "item.when" ? "when" : undefined;
    const sign = take();
    const value = take();
    if (!field || !sign || !/^[!=]==?$/.test(sign) || !value || !/^['"]/.test(value)) {
      return undefined;
    }
    return { field, equal: sign.startsWith("="), value: value.slice(1, -1) };
  }

  const condition = either();
  return at === found.length ? condition : undefined;
}

/** AIの返事に、この教材で動かせるコードがあれば、書かれたとおりに返す */
export function readCode(reply: string): string | undefined {
  const code = unwrap(reply);
  return code.length <= MAX_CODE && parse(code) ? code : undefined;
}

export function holds(condition: Condition, item: Record<Field, string>): boolean {
  if ("field" in condition) {
    return (item[condition.field] === condition.value) === condition.equal;
  }
  return condition.join === "&&"
    ? condition.parts.every((part) => holds(part, item))
    : condition.parts.some((part) => holds(part, item));
}

export function inWords(condition: Condition): string {
  if ("field" in condition) {
    const subject = condition.field === "name" ? "名前" : "いつ使うか";
    return `${subject}が「${condition.value}」${condition.equal ? "である" : "ではない"}`;
  }
  const link = condition.join === "&&" ? "、かつ、" : "、または、";
  return condition.parts
    .map((part) => ("join" in part ? `（${inWords(part)}）` : inWords(part)))
    .join(link);
}

/** 狭い画面でも読めるよう、&& と || の後で改行する。書かれた言葉は変えない */
export function linesOf(code: string): string[] {
  const lines = [""];
  for (const token of tokens(code) ?? []) {
    const line = lines.pop() ?? "";
    const tight = line === "" || line.endsWith("(") || token === ")";
    lines.push(line + (tight ? "" : " ") + token);
    if (token === "&&" || token === "||") lines.push("");
  }
  return lines;
}

const vocabulary: [word: string, meaning: string][] = [
  ["item.name", "持ち物の名前"],
  ["item.when", "いつ使うか"],
  ["===", "〜と同じ"],
  ["!==", "〜ではない"],
  ["==", "〜と同じ"],
  ["!=", "〜ではない"],
  ["&&", "どちらにも当てはまる"],
  ["||", "どちらかに当てはまる"],
];
export function wordsIn(code: string) {
  const used = new Set(tokens(code));
  return vocabulary.filter(([word]) => used.has(word));
}
