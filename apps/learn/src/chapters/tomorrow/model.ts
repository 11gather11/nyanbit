type When = "毎日" | "今日だけ";
export type ItemName = "鍵" | "財布" | "本" | "ハンカチ" | "傘" | "手紙";
export type Item = { name: ItemName; when: When };

export const basic: readonly Item[] = [
  { name: "鍵", when: "毎日" },
  { name: "財布", when: "毎日" },
  { name: "本", when: "今日だけ" },
];

/** AIの案。名前を挙げて外すか、「毎日」の物を選ぶか */
export type Plan = "daily" | readonly [ItemName, ...ItemName[]];

export function shows(plan: Plan, item: Item) {
  return plan === "daily" ? item.when === "毎日" : !plan.includes(item.name);
}
export const fits = (plan: Plan, item: Item) => shows(plan, item) === (item.when === "毎日");

/** 画面に見せるコード。shows と同じ動きになることをテストで確かめる */
export function code(plan: Plan): string[] {
  if (plan === "daily") return ["item.when === '毎日'"];
  return plan.map((name, i) => `item.name !== '${name}'${i < plan.length - 1 ? " &&" : ""}`);
}
/** その品を入れたときのコード。item.name などを、品の値に置き換える */
export function filledIn(plan: Plan, item: Item) {
  return code(plan)
    .join(" ")
    .replaceAll("item.name", `'${item.name}'`)
    .replaceAll("item.when", `'${item.when}'`);
}

export function reply(plan: Plan) {
  if (plan === "daily") return "「毎日」の物だけを、明日の持ち物に出すように直しました。";
  return plan.length === 1
    ? `明日の持ち物から「${plan[0]}」を外すように直しました。`
    : `「${plan.at(-1)}」も外すように直しました。`;
}
export function meaning(plan: Plan) {
  if (plan === "daily") return "「毎日」の物を出す";
  const names = plan.map((name) => `「${name}」`).join("でも");
  return `名前が${names}${plan.length === 1 ? "では" : "でも"}ない物を出す`;
}
export function words(plan: Plan): [word: string, meaning: string][] {
  if (plan === "daily") {
    return [
      ["item.when", "いつ使うか"],
      ["===", "〜と同じ"],
      ["'毎日'", "「毎日」という文字"],
    ];
  }
  return [
    ["item.name", "持ち物の名前"],
    ["!==", "〜ではない"],
    plan.length === 1
      ? [`'${plan[0]}'`, `「${plan[0]}」という文字`]
      : ["&&", "どちらにも当てはまる"],
  ];
}

export const requestIds = ["book", "everyday", "handkerchief", "when", "regardless"] as const;
export type RequestId = (typeof requestIds)[number];
export type Request = { text: string; plan: Plan };
export const requests: Record<RequestId, Request> = {
  book: { text: "返した本を、明日の持ち物から消して", plan: ["本"] },
  everyday: { text: "明日は、毎日使う物だけ出して", plan: "daily" },
  handkerchief: { text: "ハンカチも消して", plan: ["本", "ハンカチ"] },
  when: { text: "「今日だけ」の物が出ています。「毎日」の物だけ出して", plan: "daily" },
  regardless: { text: "名前に関係なく、「毎日」の物だけ出して", plan: "daily" },
};
const following: Record<RequestId, readonly RequestId[]> = {
  book: ["handkerchief", "when"],
  handkerchief: ["when", "regardless"],
  everyday: [],
  when: [],
  regardless: [],
};
/** 前の頼み方の次に選べるもの。まだ頼んでいなければ、最初の二つ */
export function choices(before: RequestId | undefined): readonly RequestId[] {
  return before ? following[before] : ["book", "everyday"];
}
export function connected(sent: readonly RequestId[]) {
  return sent.every((id, i) => choices(sent[i - 1]).includes(id));
}

/** 案を試すために足す品。ハンカチの名前を外した案は、傘で試す */
export function trialItem(sent: readonly RequestId[]): ItemName {
  return sent.includes("handkerchief") ? "傘" : "ハンカチ";
}

/** 希望と違う結果を見つけたときの頼み方。出てしまった物は、名前を挙げて外すこともできる */
export function repairs(plan: Plan, found: Item): Request[] {
  if (plan === "daily") return [];
  return shows(plan, found)
    ? [{ text: `${found.name}も消して`, plan: [...plan, found.name] }, requests.regardless]
    : [requests.regardless];
}
