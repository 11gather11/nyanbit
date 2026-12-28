import { expect, test as base, type Page } from "@playwright/test";
import axe from "axe-core";

declare global {
  interface Window {
    axe: typeof axe;
  }
}

const desktop = { width: 1280, height: 844 };
const inspected = new Set<string>();

function scan(page: Page) {
  return page.evaluate(async () => {
    // 動きの途中は透けていて、色の濃さを正しく測れない
    for (const animation of document.getAnimations()) {
      if (animation.effect?.getComputedTiming().endTime === Infinity) animation.cancel();
      else animation.finish();
    }
    // 背景に絵や模様があると、axe はその上の文字の色を調べずに飛ばす
    const plain = new CSSStyleSheet();
    plain.replaceSync("* { background-image: none !important; }");
    document.adoptedStyleSheets = [plain];
    const { violations } = await window.axe.run(document, { resultTypes: ["violations"] });
    document.adoptedStyleSheets = [];
    return violations.map(({ id, help, nodes }) => ({
      id,
      help,
      elements: nodes.map(({ target, failureSummary }) => ({
        target: target.join(" "),
        failureSummary,
      })),
    }));
  });
}

/** 文だけが違う画面は、同じ画面として 1 度だけ調べる */
export async function inspect(page: Page) {
  if (page.context().browser()?.browserType().name() !== "chromium") return;
  const screen = await page.evaluate(() =>
    (document.querySelector("dialog[open]") ?? document.body).outerHTML.replaceAll(
      />\s*[^<\s][^<]*/g,
      ">文",
    ),
  );
  if (inspected.has(screen)) return;
  inspected.add(screen);
  if (!(await page.evaluate(() => "axe" in window))) await page.evaluate(axe.source);

  const original = page.viewportSize() ?? desktop;
  const { pathname } = new URL(page.url());
  expect.soft(await scan(page), `${pathname}（幅 ${original.width}）`).toEqual([]);
  await page.setViewportSize(desktop);
  expect.soft(await scan(page), `${pathname}（幅 ${desktop.width}）`).toEqual([]);
  await page.setViewportSize(original);
}

/** 試験の間に、どのタブでも React のエラーが起きていないかと、終わったときの画面も調べる */
export const test = base.extend({
  page: async ({ page }, run, info) => {
    const errors: string[] = [];
    // 本文のタグの入れ子が正しくないと、React が画面を作り直し、押している途中の部品が消える。
    // 学ぶ人のコードが起こすエラーは、枠の中で見せるものなので数えない
    page.context().on("weberror", (event) => {
      const { message } = event.error();
      if (message.includes("React error")) errors.push(`${event.page()?.url() ?? ""} ${message}`);
    });
    await run(page);
    if (info.status === info.expectedStatus) await inspect(page);
    expect(errors, "画面で起きたエラー").toEqual([]);
  },
});
