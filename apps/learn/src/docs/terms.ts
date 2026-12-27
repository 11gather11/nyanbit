import glossary from "../../content/glossary.json" with { type: "json" };

export type Term = {
  id: string;
  term: string;
  aliases?: string[];
  description: string;
};
export type Piece = string | { id: string; text: string };

export const terms: readonly Term[] = glossary;

/** 長い言葉から探す。「生成AI」を「AI」だけで拾わないため */
const spellings = terms
  .flatMap(({ id, term, aliases = [] }) => [term, ...aliases].map((text) => ({ id, text })))
  .toSorted((a, b) => b.text.length - a.text.length);

const scripts = [/[\p{Script=Katakana}ー]/u, /[A-Za-z0-9]/, /\p{Script=Han}/u];
/** 同じ種類の文字が続くなら、別の言葉の一部。「バーコード」の「コード」など */
function continues(a: string | undefined, b: string | undefined) {
  return a !== undefined && b !== undefined && scripts.some((s) => s.test(a) && s.test(b));
}

/** 文から用語を見つけて分ける。seen にある用語は飛ばし、見つけた用語は seen に足す */
export function splitTerms(text: string, seen: Set<string>): Piece[] {
  const pieces: Piece[] = [];
  let plain = "";
  let at = 0;
  while (at < text.length) {
    const found = spellings.find(
      (s) =>
        text.startsWith(s.text, at) &&
        !continues(text[at - 1], s.text[0]) &&
        !continues(s.text.at(-1), text[at + s.text.length]),
    );
    const length = found?.text.length ?? 1;
    if (found && !seen.has(found.id)) {
      if (plain) pieces.push(plain);
      plain = "";
      pieces.push(found);
      seen.add(found.id);
    } else {
      plain += text.slice(at, at + length);
    }
    at += length;
  }
  if (plain) pieces.push(plain);
  return pieces;
}
