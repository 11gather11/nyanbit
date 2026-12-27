import type { Nodes, Root } from "mdast";
import type { VFile } from "vfile";

import { chapterOf } from "./chapters";

const PLACE = "第?章";
/** 数字で書くと、並べ替えたときに古い番号が残る */
const FIXED = /[0-9０-９一二三四五六七八九十]\s*章|第\s*[0-9０-９一二三四五六七八九十]+\s*部/;

/** 本文の [第?章](/docs/章の名前) に番号を入れる。まだ習っていない章を指していたら、作るのを止める */
export function remarkChapters() {
  return (tree: Root, file: VFile) => {
    const page = /content(\/docs\/.+?)(?:\/index)?\.mdx$/.exec(file.path)?.[1] ?? "/docs";
    const chapterAt = (url: string) => {
      const { pathname } = new URL(url, `https://nyanbit.invalid${page}`);
      return chapterOf(/^\/docs\/([\w-]+)/.exec(pathname)?.[1]);
    };
    const here = chapterAt(page);
    const stop = (text: string) => {
      throw new Error(`${file.path}: ${text}`);
    };
    const walk = (node: Nodes, linked?: number) => {
      let number = linked;
      if (node.type === "link") {
        const target = chapterAt(node.url);
        number = target?.number;
        if (here && target && target.number > here.number) {
          stop(`まだ習っていない章へのリンクです: ${node.url}`);
        }
      }
      if (node.type === "text") {
        if (FIXED.test(node.value))
          stop(`章や部の番号は書かず、${PLACE} のリンクにします: ${node.value}`);
        if (node.value.includes(PLACE)) {
          if (number === undefined) stop(`${PLACE} は、章へのリンクの中に書きます: ${node.value}`);
          node.value = node.value.replaceAll(PLACE, `第${number}章`);
        }
      }
      if ("children" in node) for (const child of node.children) walk(child, number);
    };
    const { title = "", description = "" } = (file.data.frontmatter ?? {}) as {
      title?: string;
      description?: string;
    };
    if (FIXED.test(title + description)) stop("題名や説明に、章や部の番号は書きません");
    walk(tree);
  };
}
