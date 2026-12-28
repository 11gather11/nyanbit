import { rehypeCodeDefaultOptions, type RehypeCodeOptions } from "fumadocs-core/mdx-plugins";

/** 本文のコードに使う言葉。新しい言葉を使うときは、ここに足す */
const languages = [
  "astro",
  "bash",
  "css",
  "diff",
  "dockerfile",
  "go",
  "graphql",
  "html",
  "js",
  "json",
  "jsx",
  "md",
  "python",
  "rust",
  "sh",
  "sql",
  "svelte",
  "text",
  "ts",
  "tsx",
  "txt",
  "yaml",
];

/**
 * HTML の中の JavaScript のように、別の言葉が入ったコードは、その言葉を先に読み込んでいたときだけ色が付く。
 * ページは同時に作られるので、使う分だけを読み込むと、作るたびに結果が変わる。色を付ける前に、いつも全部を読み込む
 */
export const highlighting: RehypeCodeOptions = {
  ...rehypeCodeDefaultOptions,
  transformers: [
    ...(rehypeCodeDefaultOptions.transformers ?? []),
    {
      name: "every-language-first",
      _fd_prepare(_, { lang }) {
        if (!languages.includes(lang)) {
          throw new Error(`highlight.ts の languages に ${lang} を足してください`);
        }
        return Promise.resolve(languages);
      },
    },
  ],
};
