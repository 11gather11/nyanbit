/** Git で記録する前の、2つの変更。work は変えただけ、stage は選んだ、recorded は記録した、gone は元に戻した */
const changes = ["index.html", "style.css"] as const;
export type Changed = (typeof changes)[number];
export type Place = "work" | "stage" | "recorded" | "gone";
export type History = Record<Changed, Place>;
type Action =
  | { type: "stage" | "unstage" | "discard"; file: Changed }
  | { type: "commit" }
  | { type: "reset" };

export const changed: History = { "index.html": "work", "style.css": "work" };

export function record(history: History, action: Action): History {
  switch (action.type) {
    case "stage":
      return { ...history, [action.file]: "stage" };
    case "unstage":
      return { ...history, [action.file]: "work" };
    case "discard":
      return { ...history, [action.file]: "gone" };
    case "commit":
      return {
        "index.html": committed(history["index.html"]),
        "style.css": committed(history["style.css"]),
      };
    case "reset":
      return changed;
    default:
      return action satisfies never;
  }
}

const committed = (place: Place): Place => (place === "stage" ? "recorded" : place);
