# 教材のサイト

[起動手順](../../CONTRIBUTING.md)　[教材の設計](../../CURRICULUM.md)　[確認手順](../../docs/testing.md)　[配信](../../docs/releasing.md)

ページは `/docs` の下にあります。[Fumadocs](https://fumadocs.dev) の部品を TanStack Start の上で使っています。

- 本文は [content/docs](content/docs) の MDX です。
- [段階](content/docs)ごとにフォルダがあります。並びは[いちばん上の meta.json](content/docs/meta.json)、題名と説明は各フォルダの `meta.json` です。
- [glossary.json](content/glossary.json) に言葉を足すと、本文に出てくるその言葉に、説明が開く点線が[自動で付きます](src/docs/remark-terms.ts)。見出し・リンク・コードには付きません。外したいページでは、先頭の `skipTerms` に言葉を並べます。
- `mermaid` のコードは、ビルドのときに[図の絵へ変わります](src/docs/remark-diagrams.ts)。読み上げのために `accTitle:` で図の内容を書きます。横に流れる図は、狭い画面用に縦の図も自動で作ります。箱の中を「名前　すること」のように全角の空白で区切ると、2行になります。
- [コードを書く広場](src/docs/playground/Playground.tsx)の見本は [content/playground](content/playground) に置きます。書いたコードは `/playground-frame` の[別のサイト扱いの枠](src/routes/playground-frame.ts)で動かし、教材の記録、親のページ、通信に触れさせません。
- 書いたコード、最後に開いたページ、キーボードの種類は、[saved.ts](src/docs/saved.ts) が学ぶ人のブラウザにだけ残します。コードは、広場ならページと見本の名前、練習なら問題の名前で分けるので、名前を変えると前のコードは戻りません。
- コードを書き換える手順は、`<Playground>` の中に `<Try title="…" file="script.js">` を並べて書きます。手順がコードの隣に1つずつ出るので、読む人がページを上下しなくて済みます。横に並べる幅を取るため、ページの先頭に `full: true` を付けます。
- 技術の「どうして生まれたか」は、1つにつき1ページを [content/docs/history](content/docs/history) の時代ごとのフォルダに置きます。先頭に `year` を書き、そのフォルダの `meta.json` の、年の順の所に足します。括弧の付いたフォルダの名前は、URLには出ません。人の名前はカタカナで書き、本文で姓と名の両方を初めて書く所だけ `（Evan You）` のように元のつづりを添えます（出典の一覧には要りません）。段階や解説のページには `<Origin id="git" />` で入口を置きます。目次の順が違うか、入口のないページがあると、[試験](src/docs/origins.test.ts)が落ちます。
- 猫（[Cat.tsx](src/docs/Cat.tsx)）は、トップ、段階の始まりと終わり、ページが見つからないときにだけ出します。本文や練習の反応には出しません。
- 段階の並びと、開いているページの場所は [route.ts](src/docs/route.ts) が `meta.json` から決めます。
- 検索の索引は、ビルドのときに[1つのファイル](src/routes/search-index[.]json.ts)へ書き出し、サーバーは[それを読んで答えます](src/routes/api.search.ts)。`pnpm dev` では、最初に検索したときに作ります。
- 直したら、ルートで `pnpm copy:check` を実行して日本語を確かめます。

## 本文のコードから、アプリを組み立てる

段階2から5の本文に載せたコードが、学ぶ人が作るアプリの正本です。[lesson-app.ts](../../scripts/lesson-app.ts) が、ページを順に読んで当てはめます。コードの囲みの題名に、ファイルの名前、全角の空白、することを書きます。

| 題名の書き方                      | すること                                   |
| --------------------------------- | ------------------------------------------ |
| `server/app.ts　全体`             | ファイルの中身を、全部これにする           |
| `server/app.ts　今のコード`       | ちょうど1か所にあることを確かめる          |
| `server/app.ts　直したあと`       | すぐ前の「今のコード」を、これに書き換える |
| `server/app.ts　いちばん下に足す` | 1行あけて、終わりに足す                    |

ほかの題名のコードは、読むだけのものとして扱います。

- 今のコードが見つからなければ、ビルドが止まります。前のページを直したら、あとのページも合わせて直します。
- Reactで作り直すページから先は、[配るフォルダ](../../kits/start)に当てはめます。使う部品は、最初から全部 `package.json` に入れてあります。
- 段階の終わりの状態は、`/uketsuke-server.zip` のようなZIPで配ります。ビルドが作るので、手で用意しません。
- [app.spec.ts](e2e/app.spec.ts) が、部品を `npm ci` で入れて、ページごとの型検査、本文に載せたテスト、画面の操作を確かめます。

## 練習の問題

1問が[1つのファイル](content/drills)です。`// 題`、`// はじめ`、`// 答え`、`// 別解` と `// 間違い`（いくつでも）、`// 確認` の順に書き、本文に `<Drill id="arrays/total" />` と置きます。確認は `check("何を確かめるか", () => 呼び出し, ほしい答え)` と書きます。HTMLやCSSを書く問題は `// 書く style.css` でファイルを、使うHTMLは `// 画面` で足します。[drills.test.ts](src/docs/drill/drills.test.ts) が、答えなら全部通り、書きかけと「間違い」は必ず落ちることを確かめます。確認を書いたら、それをすり抜ける間違いを1つ考えて足してください。
