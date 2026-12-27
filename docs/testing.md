# 学ぶ人の手順を確かめる

新しいチェックアウトでは[起動手順](../CONTRIBUTING.md)に沿って依存パッケージを準備します。以下はリポジトリのルートで実行します。

```sh
pnpm check
pnpm test
pnpm --filter @nyanbit/learn exec playwright install chromium
pnpm e2e
```

- `pnpm check` は配信用のファイルとルート定義を生成して、アプリ、Worker、配信チェックの型を検査し、書式、静的解析、使われていないコードを確認します。このビルドのAI相談には見本を使えます。
- `pnpm test` は教材の決まり、配るアプリ、相談の受付と上限をVitestで、配信チェックと自作のlintの規則、CIの決まり、CSSを `@layer` に入れる決まり、使っていない文言と変数がないこと、React Compilerがすべての部品を変換できることをNode.jsで確かめます。CIの決まりの試験にはBashと `jq` が要ります。`nix develop` の開発環境には `jq` が入っています。
- `pnpm e2e` は直前のビルドをローカルで配信してChromiumで操作します。AIの返事はテストで用意します。画面や設定を変えたらビルドし直します。
- `pnpm e2e` は、[axe-core](https://github.com/dequelabs/axe-core) で読みにくい色、名前のないボタン、見出しの順番の乱れなども、スマホとPCの幅で調べます。決まりは [accessibility.ts](../apps/learn/e2e/accessibility.ts) にまとめ、Chromiumだけで動かします。

CIでは検査を `Lint`・`Test`・`Test Web` に分けて同時に動かし、最後の `Check` がすべての成功を確かめます。このほかに、`Lint` で秘密情報を `gitleaks git .`、綴りを `typos` で調べます。どちらも `nix develop` の開発環境に入っています。

FirefoxとWebKitも使う場合は、ブラウザを追加して次のコマンドを実行します。

```sh
pnpm --filter @nyanbit/learn exec playwright install firefox webkit
pnpm --filter @nyanbit/learn exec playwright test --browser all
```

## 教材で確かめること

| 確かめること                         | 試験                                                                                                                                                                |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 目次にある全ページが読める           | [docs.spec.ts](../apps/learn/e2e/docs.spec.ts) が、スマホとPCの幅で開いて調べます。                                                                                 |
| 本文の答えが、見本で本当に動く       | [answers.spec.ts](../apps/learn/e2e/answers.spec.ts) が、本文の「今の行」を「答え」に置き換えて動かします。課題を足したら、ここにも足します。                       |
| 本文の手順で、配ったアプリが直る     | [bug-kit.test.ts](../apps/learn/src/docs/bug-kit.test.ts) と [return-kit.test.ts](../apps/learn/src/docs/return-kit.test.ts) が、本文のコードを取り出して試します。 |
| 書いたコードが、外へ届かない         | [playground.spec.ts](../apps/learn/e2e/playground.spec.ts) が、保存された記録、親のページ、通信に触れないことを確かめます。                                         |
| 本人が確かめる前に、AIへ文を送らない | [ask.spec.ts](../apps/learn/e2e/ask.spec.ts) が、送る順番、回数、失敗したときの動きを確かめます。本物のAIには送りません。                                           |
| 古い章番号と、先の章への参照がない   | [remark-chapters.ts](../apps/learn/src/docs/remark-chapters.ts) が、ビルドのときに見つけて止めます。                                                                |

変更した場面では、幅の狭い画面、キーボード操作、拡大表示で次の操作を探します。表示領域の模擬試験、実機での確認、初めて使う人の[観察](teaching/pilot.md)を分けて記録します。開発者は、本人が自力で使えたかを自動試験の結果から判断できません。

## テストを追加するとき

期待する動きは原稿と利用者の希望から決めます。保存内容や判断の誤りはロジックの近くで再現します。画面遷移、フォーカス、ファイルの受け取りなど、ブラウザで起きる問題は[操作試験](../apps/learn/e2e/)で再現します。操作には画面に見える名前を使い、次の結果が表示されるまで待ちます。

`test` は `./accessibility` から読み込み、ボタンは `./actions` の `press` で押します。押す前後と試験の終わりの画面が、自動でaxe-coreの検査に入ります。それ以外の操作で開いて、すぐ離れる画面では `inspect(page)` を呼びます。

試験ごとに架空の入力と独立した状態を用意し、失敗したときは画面、通信、操作の順序を記録します。実際の下書きや本人のファイルを添付しないでください。
