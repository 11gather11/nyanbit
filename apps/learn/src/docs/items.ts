export type Item = { name: string; when: "毎日" | "今日だけ" };

export const basic: readonly Item[] = [
  { name: "鍵", when: "毎日" },
  { name: "財布", when: "毎日" },
  { name: "本", when: "今日だけ" },
];
