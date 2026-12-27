import type { Files } from "../playground/examples";

const targets = ["index.html", "style.css", "script.js"] as const;
export type Drill = {
  title: string;
  /** 学ぶ人が書くファイル */
  target: (typeof targets)[number];
  /** 先に用意するHTML。書き換えずに使う */
  page: string;
  start: string;
  answer: string;
  /** 書き方が違っても、合っているもの。確認が断らないことを、テストで確かめる */
  others: string[];
  /** よくある間違い。確認が見逃さないことを、テストで確かめる */
  mistakes: string[];
  checks: string;
};

const mark = /^\/\/ (題|書く|画面|はじめ|答え|別解|間違い|確認)(?: (.+))?$/;

/** 1つの問題は1つのファイル。書きかけ、答え、よくある間違い、確認を並べて書く */
export function parse(source: string): Drill {
  const parts: { name: string; text: string }[] = [];
  for (const line of source.replaceAll("\r\n", "\n").split("\n")) {
    const [, name, rest = ""] = mark.exec(line) ?? [];
    const last = parts.at(-1);
    if (name) parts.push({ name, text: rest });
    else if (last) last.text += `\n${line}`;
  }
  const all = (name: string) =>
    parts.filter((part) => part.name === name).map(({ text }) => text.trim());
  const one = (name: string) => {
    const [text, ...others] = all(name);
    if (text === undefined || others.length > 0) throw new Error(`「${name}」は1つだけ書きます`);
    return text;
  };
  const [file = "script.js"] = all("書く");
  const target = targets.find((name) => name === file);
  if (!target) throw new Error(`「${file}」は書けません`);
  return {
    title: one("題"),
    target,
    page: all("画面").join("\n"),
    start: one("はじめ"),
    answer: one("答え"),
    others: all("別解"),
    mistakes: all("間違い"),
    checks: one("確認"),
  };
}

const MARK = "[確認]";
const harness = `
;const check = (() => {
  // 項目の順番は比べない。NaN や undefined は、JSON にすると別の値と見分けられなくなる
  const show = (value) => {
    if (Array.isArray(value)) return "[" + value.map(show).join(", ") + "]";
    if (value !== null && typeof value === "object") {
      const keys = Object.keys(value).sort();
      return "{ " + keys.map((key) => key + ": " + show(value[key])).join(", ") + " }";
    }
    return typeof value === "string" ? JSON.stringify(value) : String(value);
  };
  const report = console.log.bind(console);
  return (name, run, want) => {
    let got;
    try { got = show(run()); } catch (error) { got = "エラー " + error; }
    report("${MARK}" + JSON.stringify({ name, ok: got === show(want), got, want: show(want) }));
  };
})();
`;
/** 学ぶ人のコードの後ろに、確認を足して動かす。{ } で囲むと、同じ名前を使われてもぶつからない */
export const withChecks = (code: string, checks: string) => `${code}\n{${harness}\n${checks}\n}`;

export type Verdict = { name: string; ok: boolean; got: string; want: string };

export function readVerdict(text: string): Verdict | undefined {
  // 形は harness が決めているが、学ぶ人のコードも同じ印を出せる
  if (!text.startsWith(MARK)) return undefined;
  try {
    const { name, ok, got, want } = JSON.parse(text.slice(MARK.length));
    return { name: String(name), ok: ok === true, got: String(got), want: String(want) };
  } catch {
    return undefined;
  }
}

/** 枠で動かす3つのファイル。code は学ぶ人が書いた分 */
export const filesOf = ({ target, page }: Drill, code: string): Files => ({
  "index.html": page,
  "style.css": "",
  "script.js": "",
  [target]: code,
});

/** 画面を見て答える問題。値だけの問題には、見せるものがない */
export const isVisible = ({ target, page }: Drill) => target !== "script.js" || page !== "";
