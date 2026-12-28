import type { Nodes, Root } from "mdast";

import { readOrigins, type Origin } from "./origins";

/** `<Origin id>` と `<Origins from to>` に、技術の生まれた話を渡す。ページごとに、使う話だけを届ける */
export function remarkOrigins() {
  return (tree: Root) => {
    let all: Origin[] | undefined;
    const walk = (node: Nodes) => {
      if (node.type === "mdxJsxFlowElement" && /^Origins?$/.test(node.name ?? "")) {
        const given = (name: string) => {
          const found = node.attributes.find(
            (a) => a.type === "mdxJsxAttribute" && a.name === name,
          );
          return typeof found?.value === "string" ? found.value : undefined;
        };
        const id = given("id");
        const [from, to] = [Number(given("from") ?? 0), Number(given("to") ?? Infinity)];
        all ??= readOrigins();
        const stories = all.filter((one) =>
          node.name === "Origin" ? one.id === id : from <= one.year && one.year <= to,
        );
        if (stories.length === 0)
          throw new Error(`技術の話がありません: ${id ?? `${from}〜${to}`}`);
        node.attributes = [
          { type: "mdxJsxAttribute", name: "stories", value: JSON.stringify(stories) },
        ];
      }
      if ("children" in node) node.children.forEach(walk);
    };
    walk(tree);
  };
}
