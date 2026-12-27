import { renderMermaidSVG } from "beautiful-mermaid";
import type { Nodes, Root } from "mdast";

function draw(chart: string) {
  return (
    renderMermaidSVG(chart, {
      bg: "var(--color-fd-background)",
      fg: "var(--color-fd-foreground)",
      accent: "var(--color-fd-primary)",
      line: "var(--color-fd-muted-foreground)",
      muted: "var(--color-fd-muted-foreground)",
      transparent: true,
    })
      // 外からフォントを読み込まない。図の中の指定がページのほかの部分に効くのも防ぐ
      .replace(/@import url\([^)]*\);/, "")
      .replace(/^\s*text \{.*\}$/m, "")
      .replace(/^\s*svg \{/m, ".diagram svg {")
  );
}

/** Mermaid の図を、ページを作るときに絵へ変える。読む人の端末では何も動かさない */
export function remarkDiagrams() {
  const walk = (node: Nodes) => {
    if (node.type === "mdxJsxFlowElement" && node.name === "Mermaid") {
      const chart = node.attributes.find((a) => a.type === "mdxJsxAttribute" && a.name === "chart");
      if (typeof chart?.value !== "string") throw new Error("Mermaid の図が文字列ではありません");
      const label = /^\s*accTitle:\s*(.+)$/m.exec(chart.value)?.[1];
      if (!label) throw new Error("図には accTitle: で説明を付けてください");
      node.name = "Diagram";
      node.attributes = [
        { type: "mdxJsxAttribute", name: "label", value: label },
        {
          type: "mdxJsxAttribute",
          name: "svg",
          value: draw(chart.value.replace(/^\s*accTitle:.*\n/m, "")),
        },
      ];
    }
    if ("children" in node) node.children.forEach(walk);
  };
  return (tree: Root) => walk(tree);
}
