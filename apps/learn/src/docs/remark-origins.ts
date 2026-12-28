import { basename } from "node:path";

import type { Nodes, Root } from "mdast";
import type { VFile } from "vfile";

import { entryKeys, readOrigins, type Origin } from "./origins";

/**
 * 技術の歴史のページから、名前や年を渡す。ページごとに、使う分だけを届ける。
 * `<Origin id>` はその技術、`<Origins from to>` はその年の間、`<Milestone />` は自分のページの技術
 */
export function remarkOrigins() {
  return (tree: Root, file: VFile) => {
    let all: Origin[] | undefined;
    const walk = (node: Nodes) => {
      if (node.type === "mdxJsxFlowElement" && /^(Origins?|Milestone)$/.test(node.name ?? "")) {
        const given = (name: string) => {
          const found = node.attributes.find(
            (a) => a.type === "mdxJsxAttribute" && a.name === name,
          );
          return typeof found?.value === "string" ? found.value : undefined;
        };
        const id = node.name === "Milestone" ? basename(file.path, ".mdx") : given("id");
        const [from, to] = [Number(given("from") ?? 0), Number(given("to") ?? Infinity)];
        all ??= readOrigins();
        const stories = all.filter((one) =>
          node.name === "Origins" ? from <= one.year && one.year <= to : one.id === id,
        );
        if (stories.length === 0)
          throw new Error(`技術の歴史のページがありません: ${id ?? `${from}〜${to}`}`);
        node.attributes = [
          {
            type: "mdxJsxAttribute",
            name: "stories",
            value: JSON.stringify(stories, node.name === "Milestone" ? null : [...entryKeys]),
          },
        ];
      }
      if ("children" in node) node.children.forEach(walk);
    };
    walk(tree);
  };
}
