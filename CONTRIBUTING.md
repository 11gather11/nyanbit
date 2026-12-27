# Nyanbitの開発に参加する

[教材の設計](CURRICULUM.md)　[アプリの構成](apps/learn/README.md)　[テスト](docs/testing.md)　[配信](docs/releasing.md)

## 最初の起動

Node.js 24 と pnpm 12 を用意し、リポジトリのルートで実行します。Nixを使う場合は `nix develop` で開発環境に入れます。このとき、コミットの前に書式とlintを確かめて直すフックも入ります。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

ターミナルに出たURLを開きます。端末内で動かすのにCloudflareのログインやAPIキーは要りません。

## 複数人や複数のAIで進める

同じ最新のmainから作業を始め、担当ごとにブランチと作業フォルダを分けます。手元で複数の開発サーバーを動かすときは `pnpm --filter @nyanbit/learn dev --port 5174` のように、別のポート番号を使います。操作試験も同時に走らせる場合は、別の作業フォルダで `LEARN_PORT=4366 pnpm e2e` のように空いているポートを指定できます。既定は4365です。

| 変えるもの     | 最初に開く場所                                                                         | 一緒に確認するもの                                   |
| -------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 目標と学ぶ範囲 | [教材の設計](CURRICULUM.md)、[学ぶ力の一覧](docs/skills.md)                            | まだ決めていないこと                                 |
| 育てるアプリ   | [段階のページ](apps/learn/content/docs)、[配るフォルダ](kits/start)                    | [組み立てる決まり](apps/learn/README.md)、`pnpm e2e` |
| 本文と見本     | [content/docs](apps/learn/content/docs)、[見本のコード](apps/learn/content/playground) | [操作試験](apps/learn/e2e)                           |

目次、用語集、共通部品などの変更が重なるときは、誰がまとめるかを決めます。個人のファイルを、テスト用データとして使わないでください。

## プルリクエストを出す

`pnpm check`、`pnpm test`、`pnpm e2e` の順に確認します。初回のブラウザ準備と各コマンドの範囲は[テストの手引き](docs/testing.md)にあります。

PRには学ぶ人が迷っていた場面、変更後にできること、再現手順、まだ試していない条件を書きます。スクリーンショットから個人情報を除いてください。mainに入るとCIの成功後に本番に配信されます。

コードは[MIT](LICENSE)、教材の文とオリジナルの挿絵は[CC BY 4.0](LICENSE-CONTENT.md)で公開されます。第三者の権利を確認できない素材は含めないでください。
