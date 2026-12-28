import { renderMermaidSVG } from "beautiful-mermaid";
import type { Nodes, Root } from "mdast";

/** 種類ごとに、部品が図のまわりに必ず付ける余白。本文と左右がそろうように切り取る */
const margin = { flowchart: 0, sequenceDiagram: 24, erDiagram: 34 };
const isKind = (word: string): word is keyof typeof margin => word in margin;

function draw(chart: string, id: string) {
  const kind = /\w+/.exec(chart)?.[0] ?? "";
  if (!isKind(kind)) throw new Error(`見た目を決めていない種類の図です: ${kind}`);
  const cut = margin[kind];
  return (
    renderMermaidSVG(chart, { padding: 6, nodeSpacing: 20, layerSpacing: 28, transparent: true })
      // 外からフォントを読み込まない。色と文字は docs-parts.css で決める
      .replace(/<style>[\s\S]*?<\/style>/, "")
      .replace(/ style="[^"]*"/, "")
      .replace(/viewBox="0 0 (\S+) (\S+)" width="\S+" height="\S+"/, (_, width, height) => {
        const [w, h] = [Number(width) - cut * 2, Number(height) - cut * 2];
        return `data-kind="${kind}" viewBox="${cut} ${cut} ${w} ${h}" width="${Math.round(w * 1.12)}"`;
      })
      // 矢印の形は名前で呼ばれる。同じページの、ほかの図の形を呼ばないようにする
      .replaceAll(/(id="|url\(#)([\w-]*arrow[\w-]*)/g, `$1${id}-$2`)
  );
}

/** 横に流れる図は、狭い画面では字が読めないほど縮むので、縦に流れる図も作っておく */
function drawAll(source: string, id: string) {
  if (!source.trimStart().startsWith("flowchart")) return draw(source, id);
  // 全角の空白で区切った「名前」と「すること」は、2行に分ける
  const chart = source.replaceAll("　", "<br/>");
  const tall = chart.replace(/^(\s*flowchart) (LR|RL)/, (_, head, way) =>
    way === "LR" ? `${head} TD` : `${head} BT`,
  );
  if (tall === chart) return draw(chart, id);
  return `<div class="wide">${draw(chart, id)}</div><div class="tall">${draw(tall, `${id}-tall`)}</div>`;
}

/** Mermaid の図を、ページを作るときに絵へ変える。読む人の端末では何も動かさない */
export function remarkDiagrams() {
  const walk = (node: Nodes, index: number) => {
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
          value: drawAll(chart.value.replace(/^\s*accTitle:.*\n/m, ""), `diagram-${index}`),
        },
      ];
    }
    if ("children" in node) node.children.forEach(walk);
  };
  return (tree: Root) => walk(tree, 0);
}
