# 教材のサイト

[起動手順](../../CONTRIBUTING.md)　[教材の設計](../../CURRICULUM.md)　[確認手順](../../docs/testing.md)　[配信](../../docs/releasing.md)

教材の中身は作り直している途中です。今あるのは、[トップ](src/routes/index.tsx)、コードを書く広場、用語一覧と、教材を載せるための仕組みだけです。

ページは `/docs` の下にあります。[Fumadocs](https://fumadocs.dev) の部品を TanStack Start の上で使っています。

- 本文は [content/docs](content/docs) の MDX、並びは [meta.json](content/docs/meta.json) です。
- [glossary.json](content/glossary.json) に言葉を足すと、本文に出てくるその言葉に、説明が開く点線が[自動で付きます](src/docs/remark-terms.ts)。見出し・リンク・コードには付きません。外したいページでは、先頭の `skipTerms` に言葉を並べます。
- `mermaid` のコードは、ビルドのときに[図の絵へ変わります](src/docs/remark-diagrams.ts)。読み上げのために `accTitle:` で図の内容を書きます。
- [コードを書く広場](src/docs/playground/Playground.tsx)の見本は [content/playground](content/playground) に置きます。書いたコードは `/playground-frame` の[別のサイト扱いの枠](src/routes/playground-frame.ts)で動かし、教材の記録、親のページ、通信に触れさせません。
- 囲み（`Callout`）は猫のひとことになります。「にゃ」は広場の反応だけに使い、説明の文には使いません。
- 直したら、ルートで `pnpm copy:check` を実行して日本語を確かめます。
