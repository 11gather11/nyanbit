const sources = import.meta.glob<string>("../../../content/drills/*/*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
});

type Drill = {
  title: string;
  start: string;
  answer: string;
  /** よくある間違い。確認が見逃さないことを、テストで確かめる */
  mistakes: string[];
  checks: string;
};

const mark = /^\/\/ (題|はじめ|答え|間違い|確認)(?: (.+))?$/;

/** 1つの問題は1つのファイル。書きかけ、答え、よくある間違い、確認を並べて書く */
function parse(source: string): Drill {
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
  return {
    title: one("題"),
    start: one("はじめ"),
    answer: one("答え"),
    mistakes: all("間違い"),
    checks: one("確認"),
  };
}

export const drills: Readonly<Record<string, Drill>> = Object.fromEntries(
  Object.entries(sources).map(([path, source]) => [
    path.replace(/^.*\/drills\/(.+)\.txt$/, "$1"),
    parse(source),
  ]),
);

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
/** 学ぶ人のコードの後ろに、確認を足して動かす */
export const withChecks = (code: string, checks: string) => `${code}\n${harness}\n${checks}`;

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
