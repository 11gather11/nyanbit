/** エラーの文から、最初に見直す所を選ぶ。文はブラウザごとに違う */
export type Advice = "name" | "symbol" | "part" | "other";

export function adviseOn(error: string): Advice {
  if (/is not defined|Can't find variable/.test(error)) return "name";
  if (/\bnull\b/.test(error)) return "part";
  if (/SyntaxError/.test(error)) return "symbol";
  return "other";
}
