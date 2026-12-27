import { globSync, readFileSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import { filesOf, isVisible, parse, readVerdict, withChecks } from "../src/docs/drill/parse";
import type { Files } from "../src/docs/playground/examples";

const folder = new URL("../content/drills/", import.meta.url).pathname;
const drills = globSync("*/*.txt", { cwd: folder })
  .map((path) => ({ path, drill: parse(readFileSync(folder + path, "utf8")) }))
  .filter(({ drill }) => isVisible(drill));

/** 練習のページと同じ枠で動かし、届いた知らせを集める */
const collect = (page: Page, files: Files) =>
  page.evaluate(
    (sent) =>
      new Promise<string[]>((finish) => {
        const frame = document.createElement("iframe");
        frame.setAttribute("sandbox", "allow-scripts allow-forms");
        frame.style.cssText = "visibility: hidden; width: 320px; height: 256px";
        const texts: string[] = [];
        const receive = ({ source, data }: MessageEvent) => {
          if (source !== frame.contentWindow) return;
          if (data.kind === "ready") frame.contentWindow?.postMessage(sent, "*");
          else if (data.kind === "done") {
            window.removeEventListener("message", receive);
            frame.remove();
            finish(texts);
          } else texts.push(data.text);
        };
        window.addEventListener("message", receive);
        frame.src = "/playground-frame";
        document.body.appendChild(frame);
      }),
    files,
  );

test("page exercises pass with the answer, and fail with the start and common mistakes", async ({
  page,
}) => {
  await page.goto("/docs/drills");
  const failed = async (drill: (typeof drills)[number]["drill"], code: string) => {
    const files = filesOf(drill, code);
    const texts = await collect(page, {
      ...files,
      "script.js": withChecks(files["script.js"], drill.checks),
    });
    const verdicts = texts.flatMap((text) => readVerdict(text) ?? []);
    expect(verdicts.length).toBeGreaterThan(1);
    return verdicts.filter(({ ok }) => !ok);
  };
  await Promise.all(
    drills.map(async ({ path, drill }) => {
      await Promise.all(
        [drill.answer, ...drill.others].map(async (code) => {
          expect(await failed(drill, code), path).toEqual([]);
        }),
      );
      const wrong = await Promise.all(
        [drill.start, ...drill.mistakes].map((code) => failed(drill, code)),
      );
      wrong.forEach((found, number) => {
        expect(found, `${path} の間違い${number}`).not.toEqual([]);
      });
    }),
  );
});
