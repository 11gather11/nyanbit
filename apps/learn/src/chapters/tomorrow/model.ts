import { m } from "$paraglide/messages";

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
  if (plan === "daily") return m.ch1_reply_daily();
  return plan.length === 1
    ? m.ch1_reply_remove_one({ name: plan[0] })
    : m.ch1_reply_remove_also({ name: plan.at(-1) ?? plan[0] });
}
export function meaning(plan: Plan) {
  if (plan === "daily") return m.ch1_meaning_daily();
  if (plan.length === 1) return m.ch1_meaning_not_one({ name: plan[0] });
  const names = plan
    .map((name) => m.ch1_meaning_name_quote({ name }))
    .join(m.ch1_meaning_name_join());
  return m.ch1_meaning_not_many({ names });
}
export function words(plan: Plan): [word: string, meaning: string][] {
  if (plan === "daily") {
    return [
      ["item.when", m.ch1_word_item_when()],
      ["===", m.ch1_word_equals()],
      ["'毎日'", m.ch1_word_daily_literal()],
    ];
  }
  return [
    ["item.name", m.ch1_word_item_name()],
    ["!==", m.ch1_word_not_equals()],
    plan.length === 1
      ? [`'${plan[0]}'`, m.ch1_word_name_literal({ name: plan[0] })]
      : ["&&", m.ch1_word_and()],
  ];
}

export const requestIds = ["book", "everyday", "handkerchief", "when", "regardless"] as const;
export type RequestId = (typeof requestIds)[number];
export type Request = { text: string; plan: Plan };
export const requests: Record<RequestId, Request> = {
  book: { text: m.ch1_request_book(), plan: ["本"] },
  everyday: { text: m.ch1_request_everyday(), plan: "daily" },
  handkerchief: { text: m.ch1_request_handkerchief(), plan: ["本", "ハンカチ"] },
  when: { text: m.ch1_request_when(), plan: "daily" },
  regardless: { text: m.ch1_request_regardless(), plan: "daily" },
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
    ? [
        { text: m.ch1_repair_remove_also({ name: found.name }), plan: [...plan, found.name] },
        requests.regardless,
      ]
    : [requests.regardless];
}
