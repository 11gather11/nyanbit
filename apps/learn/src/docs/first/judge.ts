/** 欄に入れる方法。paste は貼って、undo は取り消して、ほしい文にする */
export type Way = "type" | "paste" | "undo";
export type Verdict =
  | "done"
  | "empty"
  | "kana"
  | "latin"
  | "extra"
  | "different"
  | "typed"
  | "repaste"
  | "slip"
  | "retyped";

const ascii = /^[\x20-\x7e]*$/;

/**
 * 欄に入っている文を見て、次に何を伝えるかを決める。
 * reading は、変換しなくても合っていることにする読み。acted は、最後の操作が決めた方法だったか
 */
export function judge(
  value: string,
  {
    want,
    reading,
    way,
    acted,
  }: { want: string; reading?: string | undefined; way: Way; acted: boolean },
): Verdict {
  // 日本語の入力のまま数字を打つと全角になる。数字は、それでも合っている
  const got = (/^\d+$/.test(want) ? value.normalize("NFKC") : value).trim();
  if (got === want || got === reading) {
    if (way === "type" || acted) return "done";
    return way === "paste" ? "typed" : "retyped";
  }
  if (way !== "type") {
    if (way === "paste" && acted) return "repaste";
    // 見本にない文字は、⌘を押し損ねて入った文字とみなす
    return Array.from(got).every((letter) => want.includes(letter)) ? "empty" : "slip";
  }
  if (got === "" || want.startsWith(got) || reading?.startsWith(got)) return "empty";
  if (ascii.test(want) && !ascii.test(got)) return "kana";
  if (!ascii.test(want) && ascii.test(got)) return "latin";
  return got.includes(want) ? "extra" : "different";
}
