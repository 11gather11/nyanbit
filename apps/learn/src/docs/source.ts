import { loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";

import { chapterOf } from "./chapters";

const docs = defineDocs({ dir: "content/docs" });

export const docsClient = docs.client();
export const source = loader(docs.toFumadocsSource(), {
  baseUrl: "/docs",
  pageTree: {
    transformers: [
      {
        folder(node, path) {
          const chapter = chapterOf(path);
          if (!chapter || typeof node.name !== "string") return node;
          return { ...node, name: `第${chapter.number}章　${node.name}` };
        },
      },
    ],
  },
});
