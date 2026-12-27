const sources = import.meta.glob<string>("../../../content/drills/*/*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
});

type Drill = { title: string; start: string; answer: string; checks: string };

const shape = /^\/\/ 題 (.+)\n\/\/ はじめ\n(.*?)\/\/ 答え\n(.*?)\/\/ 確認\n(.*)$/s;

/** 1つの問題は1つのファイル。書きかけ、答え、確認を並べて書く */
function parse(source: string): Drill {
  const [, title, start, answer, checks] = shape.exec(source) ?? [];
  if (!title || start === undefined || !answer || !checks) throw new Error(`問題の形が違います`);
  return { title, start: start.trim(), answer: answer.trim(), checks: checks.trim() };
}

export const drills: Readonly<Record<string, Drill>> = Object.fromEntries(
  Object.entries(sources).map(([path, source]) => [
    path.replace(/^.*\/drills\/(.+)\.txt$/, "$1"),
    parse(source),
  ]),
);

const MARK = "[確認]";
const harness = `
;const check = (name, run, want) => {
  let got, failed = false;
  try { got = JSON.stringify(run()); } catch (error) { got = String(error); failed = true; }
  const ok = !failed && got === JSON.stringify(want);
  console.log("${MARK}" + JSON.stringify({ name, ok, got: got ?? "undefined", want: JSON.stringify(want) }));
};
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
