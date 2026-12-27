/** 同じ名前の2つのファイル。text は開いて見えている文字、saved は保存されている文字 */
export const paths = ["見本 / 持ち物.txt", "練習 / 持ち物.txt"] as const;
type Path = (typeof paths)[number];
type Umbrella = "傘" | "青い傘";
export type TwoFiles = { open: Path; text: Umbrella; saved: Record<Path, Umbrella> };
type Action = { type: "open"; path: Path } | { type: "write"; text: Umbrella } | { type: "save" };

export const untouched: TwoFiles = {
  open: "練習 / 持ち物.txt",
  text: "傘",
  saved: { "見本 / 持ち物.txt": "傘", "練習 / 持ち物.txt": "傘" },
};

export function change(files: TwoFiles, action: Action): TwoFiles {
  switch (action.type) {
    case "open":
      return { ...files, open: action.path, text: files.saved[action.path] };
    case "write":
      return { ...files, text: action.text };
    case "save":
      return { ...files, saved: { ...files.saved, [files.open]: files.text } };
    default:
      return action satisfies never;
  }
}
