# 学ぶ人の手順を確かめる

新しいチェックアウトでは[起動手順](../CONTRIBUTING.md)に沿って依存パッケージを準備します。以下はリポジトリのルートで実行します。

```sh
pnpm check
pnpm test
pnpm --filter @tsukurimichi/learn exec playwright install chromium
pnpm e2e
```

- `pnpm check` は配信用のファイルとルート定義を生成して、アプリと配信チェックの型を検査し、書式、静的解析、使われていないコードを確認します。
- `pnpm test` は用語の付け方と、広場の助言をVitestで、配信チェックと自作のlintの規則、CIの決まり、CSSを `@layer` に入れる決まり、使っていない文言と変数がないこと、React Compilerがすべての部品を変換できることをNode.jsで確かめます。CIの決まりの試験にはBashと `jq` が要ります。`nix develop` の開発環境には `jq` が入っています。
- `pnpm e2e` は直前のビルドをローカルで配信してChromiumで操作します。画面や設定を変えたらビルドし直します。
- `pnpm e2e` は、[axe-core](https://github.com/dequelabs/axe-core) で読みにくい色、名前のないボタン、見出しの順番の乱れなども、スマホとPCの幅で調べます。決まりは [accessibility.ts](../apps/learn/e2e/accessibility.ts) にまとめ、Chromiumだけで動かします。

CIでは検査を `Lint`・`Test`・`Test Web` に分けて同時に動かし、最後の `Check` がすべての成功を確かめます。このほかに、`Lint` で秘密情報を `gitleaks git .`、綴りを `typos` で調べます。どちらも `nix develop` の開発環境に入っています。

FirefoxとWebKitも使う場合は、ブラウザを追加して次のコマンドを実行します。

```sh
pnpm --filter @tsukurimichi/learn exec playwright install firefox webkit
LEARN_BROWSER=firefox pnpm e2e
LEARN_BROWSER=webkit pnpm e2e
```

## 教材で確かめること

| 確かめること                         | 試験                                                                                                                                                                    |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 目次にある全ページが読める           | [docs.spec.ts](../apps/learn/e2e/docs.spec.ts) が、スマホとPCの幅で開いて調べます。                                                                                     |
| 本文のコードで、アプリが動く         | [app.spec.ts](../apps/learn/e2e/app.spec.ts) が、本文から組み立てたアプリに部品を入れ、型検査、本文のテスト、画面の操作を確かめます。部品を集めるので、通信が要ります。 |
| 練習の答えが、確認を全部通る         | [drills.test.ts](../apps/learn/src/docs/drill/drills.test.ts) が、答えと書きかけの両方を動かします。                                                                    |
| 画面の練習の答え合わせ               | [drills.spec.ts](../apps/learn/e2e/drills.spec.ts) が、本物のブラウザの枠で、答えが通り、書きかけとよくある間違いが落ちることを確かめます。                             |
| Reactの問題集の答え合わせ            | [react.spec.ts](../apps/learn/e2e/react.spec.ts) が、答えが通り、書きかけとよくある間違いが落ちることを確かめます。                                                     |
| 壊れたアプリと、SQLとAPIの答え合わせ | [repair.spec.ts](../apps/learn/e2e/repair.spec.ts) が、仕込んだ不具合が本文のとおりに起きることと、よくある間違いのSQLとAPIが合格しないことを確かめます。               |
| 書いたコードと、読んだ所が残る       | [saved.spec.ts](../apps/learn/e2e/saved.spec.ts) が、移動と再読み込みのあとに戻ること、混ざらないこと、残せないブラウザや壊れた記録でも使えることを確かめます。         |
| 書いたコードが、外へ届かない         | [playground.spec.ts](../apps/learn/e2e/playground.spec.ts) が、保存された記録、親のページ、通信に触れないことを確かめます。                                             |

変更した場面では、幅の狭い画面、キーボード操作、拡大表示でも、次の操作を見つけられるか確かめます。表示領域の模擬試験、実機での確認、初めて使う人の観察を分けて記録します。開発者は、本人が自力で使えたかを自動試験の結果から判断できません。

## テストを追加するとき

期待する動きは原稿と利用者の希望から決めます。判断の誤りはロジックの近くで再現します。画面遷移、フォーカスなど、ブラウザで起きる問題は[操作試験](../apps/learn/e2e/)で再現します。操作には画面に見える名前を使い、次の結果が表示されるまで待ちます。

`test` は `./accessibility` から読み込み、ボタンは `./actions` の `press` で押します。押す前後と試験の終わりの画面が、自動でaxe-coreの検査に入ります。それ以外の操作で開いて、すぐ離れる画面では `inspect(page)` を呼びます。

試験ごとに架空の入力と独立した状態を用意し、失敗したときは画面、通信、操作の順序を記録します。個人のファイルを添付しないでください。
