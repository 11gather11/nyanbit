/** 画面の中の小さなPC。ファイル、サーバー、ブラウザの三つが別々に変わる */
export const headings = ["明日の持ち物", "明日のかばん", "わたしの持ち物"] as const;
export type Heading = (typeof headings)[number];

export type Desk = {
  running: boolean;
  /** 書いている途中の見出し */
  draft: Heading;
  /** 保存した index.html の見出し */
  file: Heading;
  /** ブラウザが最後に受け取った物。サーバーを止めても、読み込み直すまで変わらない */
  tab: "empty" | "refused" | Heading;
};
export type Action = { type: "run" | "stop" | "load" | "save" } | { type: "write"; to: Heading };

export const newDesk = (heading: Heading = "明日の持ち物"): Desk => ({
  running: false,
  draft: heading,
  file: heading,
  tab: "empty",
});

export function operate(desk: Desk, action: Action): Desk {
  switch (action.type) {
    case "run":
      return { ...desk, running: true };
    case "stop":
      return { ...desk, running: false };
    case "load":
      return { ...desk, tab: desk.running ? desk.file : "refused" };
    case "write":
      return { ...desk, draft: action.to };
    case "save":
      return { ...desk, file: desk.draft };
    default:
      return action satisfies never;
  }
}
