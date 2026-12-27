import type { Nodes, Root } from "mdast";
import type { VFile } from "vfile";

import { splitTerms, terms } from "./terms";

const untouched = new Set(["heading", "link", "linkReference", "code", "inlineCode"]);
/** href のある部品は全体がリンクになる。中に説明を開く場所を作ると、押したときの動きがぶつかる */
const isLink = (node: Nodes) =>
  "attributes" in node &&
  node.attributes.some((a) => a.type === "mdxJsxAttribute" && a.name === "href");
const blocks = new Set(["paragraph", "tableCell"]);

function wrap(node: Nodes, seen: Set<string>, skipped: readonly string[]) {
  if (untouched.has(node.type) || isLink(node) || !("children" in node)) return;
  const here = blocks.has(node.type) ? new Set(skipped) : seen;
  // 親の種類ごとに子の型が違うので、置き換えは同じ配列の中で行う
  const siblings: Nodes[] = node.children;
  const replaced = siblings.flatMap((child): Nodes[] => {
    if (child.type !== "text") {
      wrap(child, here, skipped);
      return [child];
    }
    return splitTerms(child.value, here).map((piece) =>
      typeof piece === "string"
        ? { type: "text", value: piece }
        : {
            type: "mdxJsxTextElement",
            name: "Term",
            attributes: [{ type: "mdxJsxAttribute", name: "id", value: piece.id }],
            children: [{ type: "text", value: piece.text }],
          },
    );
  });
  siblings.splice(0, siblings.length, ...replaced);
}

/** 本文の用語を、説明が開く表示に替える。ページの skipTerms に書いた言葉は外す */
export function remarkTerms() {
  return (tree: Root, file: VFile) => {
    const { skipTerms = [] } = (file.data.frontmatter ?? {}) as { skipTerms?: string[] };
    const skipped = terms.filter(({ term }) => skipTerms.includes(term)).map(({ id }) => id);
    wrap(tree, new Set(skipped), skipped);
  };
}
