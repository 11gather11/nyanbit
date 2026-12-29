import type { useFetchSearch } from "fumadocs-core/search/client";

type Items = NonNullable<ReturnType<typeof useFetchSearch>["data"]>["items"];
type Row = Exclude<Items[number], { type: "table" }>;
type Content = Row["hastContent"];

/** 本文の部品（<Origin /> など）は読める文を持たないので、文字だけを拾う */
function textIn(node: Content | Content["children"][number]): string {
  if (node.type === "text") return node.value;
  return "children" in node ? node.children.map(textIn).join("") : "";
}

/** 検索の結果を、1行の文の並びにする */
export function found(items: Items) {
  return items
    .flatMap((item) => (item.type === "table" ? item.rows : item))
    .map(({ id, url, type, hastContent }) => ({
      id,
      url,
      page: type === "page",
      text: textIn(hastContent).trim(),
    }))
    .filter(({ text }) => text !== "");
}
