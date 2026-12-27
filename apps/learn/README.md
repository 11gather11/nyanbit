# 教材のサイト

[起動手順](../../CONTRIBUTING.md)　[教材の設計](../../CURRICULUM.md)　[確認手順](../../docs/testing.md)　[配信](../../docs/releasing.md)

[トップ](src/routes/index.tsx) `/` から最初の章へ進みます。教材は `/docs` の下にあり、章のURLは `/docs/files` のように名前で付けます。読んだ所は保存しません。

## 教材のページ

`/docs` は、順番に読んでも途中から開いても分かる形の教材です。[Fumadocs](https://fumadocs.dev) の部品を TanStack Start の上で使っています。

- 本文は [content/docs](content/docs) の MDX です。章の並びと部は[いちばん上の meta.json](content/docs/meta.json)、章の題名とページの並びは各フォルダの `meta.json` です。
- 章の番号は並びから付きます。本文では `[第?章](/docs/files)` と書くと、番号が入ります。数字で書いた章番号と、まだ習っていない章へのリンクがあると、[ビルドが止まります](src/docs/remark-chapters.ts)。
- [glossary.json](content/glossary.json) に言葉を足すと、本文に出てくるその言葉に、説明が開く点線が[自動で付きます](src/docs/remark-terms.ts)。見出し・リンク・コードには付きません。外したいページでは、先頭の `skipTerms` に言葉を並べます。
- `mermaid` のコードは、ビルドのときに[図の絵へ変わります](src/docs/remark-diagrams.ts)。読み上げのために `accTitle:` で図の内容を書きます。
- 課題の答えは、`js title="今の行"` と `js title="答え"` のコードを順番に並べて書きます。[answers.spec.ts](e2e/answers.spec.ts) に足すと、見本に当てはめて動かします。
- 途中で試す部品は `src/docs/Try*.tsx` に置き、[mdx.tsx](src/docs/mdx.tsx) に登録します。飛ばしても本文が分かるように書きます。
- [コードを書く広場](src/docs/playground/Playground.tsx)の見本は [content/playground](content/playground) に置きます。書いたコードは `/playground-frame` の[別のサイト扱いの枠](src/routes/playground-frame.ts)で動かし、教材の記録、親のページ、通信に触れさせません。
- 囲み（`Callout`）は猫のひとことになります。「にゃ」は広場の反応だけに使い、説明の文には使いません。
- 直したら、ルートで `pnpm copy:check --file content` を実行して日本語を確かめます。

## 配るアプリ

[kits](../../kits) のフォルダを、[ビルド](vite.config.ts)が `/nyanbit-memo.zip` のようなZIPにまとめます。ZIPの名前と、展開したフォルダの名前は同じです。本文の手順で直すと動くことは、[単体テスト](src/docs)が確かめます。

## 本物のAIに頼む

「AIに頼んで、確かめる」のページに、[本物のAIに頼む練習](src/docs/TryAI.tsx)があります。本人が文を書き、送る内容を見て「この文をAIに送る」を押したときだけ、[受付状況を確かめてから1回送ります](src/docs/ask/request.ts)。送らずに見本の返事を見ることもできます。書いた文は、URLやブラウザの保存場所に残しません。

[サーバー](worker/consult.ts)は[固定の指示](src/docs/ask/consult.ts)と文を Cloudflare Workers AI に渡します。返すのは、AIが書いた条件式のうち、[品名と「いつ使うか」を比べる書き方](src/docs/ask/condition.ts)だけです。式はJavaScriptとして実行せず、読み取った条件を教材が当てはめます。

専用の [Durable Object](worker/budget.ts) が保存するのはUTCの日付と件数です。本番と各プレビューでそれぞれ全員合わせて1日50回まで。入力はUTF-16で240単位、出力は最大128トークンです。送信した後で失敗しても枠は戻しません。アプリから自動で再送することもありません。回数制限は金額の上限を保証しません。[料金](https://developers.cloudflare.com/workers-ai/platform/pricing/)と[データの取り扱い](https://developers.cloudflare.com/workers-ai/platform/data-usage/)を参照してください。

2026年12月に架空の文20件で試したところ、20件とも読める条件が返り、14件が頼んだとおりでした。ずれた例は、本文で「読んで確かめる」理由として使っています。

## 章を足す、並べ替える

1. [章ごとの教え方](../../docs/teaching/chapters.md)で、本人が何を決め、どの結果を見るかを決めます。
2. `content/docs/<名前>/` に `meta.json` とページを作り、[いちばん上の meta.json](content/docs/meta.json) の並びに名前を入れます。
3. 別の題材で「自分でやってみる」ページを作り、答えの試験を足します。
4. [設計書](../../CURRICULUM.md)の番号と状態を直します。
