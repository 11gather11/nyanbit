import type { Root } from "mdast";
import { expect, test } from "vite-plus/test";

import { leaveRoom, remarkDiagrams } from "./remark-diagrams";

test("箱のすぐ手前で曲がる線は、矢印の前にまっすぐな線を残す", () => {
  expect(leaveRoom("0,0 0,90 50,90 50,100")).toBe("0,0 0,70 50,70 50,100");
  expect(leaveRoom("100,0 10,0 10,20 0,20")).toBe("100,0 30,0 30,20 0,20");
});

test("短い線は真ん中で曲げ、余裕のある線とまっすぐな線は変えない", () => {
  expect(leaveRoom("0,0 0,35 50,35 50,40")).toBe("0,0 0,20 50,20 50,40");
  expect(leaveRoom("0,0 0,20 50,20 50,100")).toBe("0,0 0,20 50,20 50,100");
  expect(leaveRoom("0,0 100,0")).toBe("0,0 100,0");
});

/** 本文に書いた図が、ページに出る絵になるまでを通す */
function drawn(chart: string) {
  const tree: Root = {
    type: "root",
    children: [
      {
        type: "mdxJsxFlowElement",
        name: "Mermaid",
        attributes: [{ type: "mdxJsxAttribute", name: "chart", value: chart }],
        children: [],
      },
    ],
  };
  remarkDiagrams()(tree);
  return JSON.stringify(tree).replaceAll('\\"', '"');
}

test("図の矢印は決まった大きさにし、曲がり角を箱から離す", () => {
  const flow = drawn(
    "flowchart LR\n  accTitle: 枝\n  A[main　段階3まで] --> B[枝　テスト]\n  B --> C[枝　理由を足す]\n  C --> D[main　取り込んだあと]\n  A --> D",
  );
  const sequence = drawn("sequenceDiagram\n  accTitle: 頼む\n  A->>B: 頼む\n  B-->>A: 返す");
  for (const svg of [flow, sequence]) {
    expect(svg).toContain('markerUnits="userSpaceOnUse"');
    expect(svg).not.toContain('markerWidth="8"');
  }
  const bent = [...flow.matchAll(/class="edge"[^>]* points="([^"]+)"/g)]
    .map(([, points = ""]) => points.split(" ").map((point) => point.split(",").map(Number)))
    .filter((line) => line.length > 2);
  expect(bent.length).toBeGreaterThan(0);
  for (const line of bent) {
    const [[x = 0, y = 0] = [], [endX = 0, endY = 0] = []] = line.slice(-2);
    expect(Math.hypot(endX - x, endY - y)).toBeGreaterThanOrEqual(20);
  }
});
