# Nyanbitを配信する

[本番](https://nyanbit.11gather11.workers.dev/)では、一つのCloudflare WorkerがTanStack Startの学習ページ、練習用ファイル、AI相談を配信します。[CIの定義](../.github/workflows/ci.yml)が実行する手順を確認できます。

## PRを出す前

通常の開発には[ローカルのビルドと操作試験](testing.md)を使います。配信する構成を検証するときは、リポジトリのルートで次を実行します。

```sh
VITE_BUILD_REVISION="$(git rev-parse HEAD)" pnpm build:deploy
pnpm --filter @nyanbit/learn exec cf deploy --prebuilt --no-provision --dry-run
```

`build:deploy` はWorkers AIの接続先を含むため、実際の相談を送ると利用料が発生する可能性があります。[上限と送信内容](../apps/learn/README.md)を確認してください。画面の確認だけなら見本で進めます。

外部プレビューの公開が必要なときだけ、権限のある人が下の例の `PREVIEW_NAME` に担当ごとに決めた名前を設定して実行します。同じ名前は同じプレビューを更新します。公開してよい原稿と架空のデータだけを使ってください。

```sh
VITE_BUILD_REVISION="$(git rev-parse HEAD)" pnpm --filter @nyanbit/learn exec cf previews deploy --preview-name "$PREVIEW_NAME"
```

新しく作った直後は、相談回数の保存先が整うまで「AIを利用できません」と出ることがあります。確認が終わったら消します。

```sh
pnpm --filter @nyanbit/learn exec cf previews delete "$PREVIEW_NAME" --worker nyanbit
```

本番への切り替えはmainのCIで行います。プレビューと本番にはそれぞれ独立した相談回数の上限があります。[設定](../apps/learn/cloudflare.config.ts)の `env` に `DailyBudget` をつなぐと、プレビューも本番の回数を使ってしまいます。

## GitHub Actionsでの流れ

1. PRでは、Node.js 24とリポジトリ指定のpnpmを使い、依存を固定してインストールした上で、検査を分けて動かします。`Lint` は静的検査と秘密情報・綴りの検査、`Test` は単体試験、`Test Web` は配信用ビルドとChromiumでの操作試験を担当します。`Test Web` は2つに分かれ、それぞれが同じコミットをビルドして試験の半分を受け持ちます。同じリポジトリのPRとmainでは、1つ目が `apps/learn/.cloudflare/output` を `nyanbit-output` に保存します。最後の `Check` は、すべてが成功し、2つのビルドの中身が一致したときだけ通ります。マージに必須の検査は `Check` です。
2. mainに入ると、そのコミットでも同じ検査が走ります。`Check` が成功したら `Deploy production site` と `Prepare and publish release` が別々に進みます。後からmainが更新された場合、両ジョブは開始時の照合で古いコミットを見送ります。
3. `Deploy production site` は `production` 環境の `CLOUDFLARE_ACCOUNT_ID` と `CLOUDFLARE_API_TOKEN` を使います。操作試験を通った `nyanbit-output` を `cf deploy --prebuilt` で配信し、実際のURLを確かめます。Summaryにはコミット、Workerのバージョン、確認結果が残ります。
4. `Prepare and publish release` は `release` 環境の `RELEASE_APP_CLIENT_ID` と `RELEASE_APP_PRIVATE_KEY` でRelease Pleaseを実行します。リリース用PRの作成・更新と、そのマージ後のタグやGitHub Releaseの作成を担当します。サイトはリリース用PRのマージを待たずに更新されます。

両環境へのアクセスはmainに制限します。設定値をローカルのファイルやPR本文に書かないでください。

## 配信と復旧の確認

[配信チェック](../scripts/smoke.ts)はトップ、学習内容、各章の `X-Nyanbit-Revision` が対象コミットと一致するかを調べ、存在しないページ、画像、練習用ZIP、JavaScriptとCSS、相談の受付状態も確認します。配信直後はURLごとに反映時刻が異なることがあります。全体で60秒の猶予を取り、未反映や取得失敗があったURLだけを再確認します。AIへの質問は送りません。手元で再確認する場合は、その実行の成果物を展開し、下の引数にサイトURL、展開先の `v1/workers/default/assets` ディレクトリ、コミットの完全なSHAを渡します。

```sh
node scripts/smoke.ts "$SITE_URL" "$CLIENT_DIRECTORY" "$COMMIT_SHA"
```

配信後にチェックが失敗しても、すでに利用者に新しい版が届いていることがあります。Summaryで対象の版を確認し、失敗したURLと返ってきた版を調べます。画面を開いて「もくじ」から3章に移れるか、見本だけで進めるかも確かめます。

原則として問題を直すPRを作り、CIから再配信します。緊急時は[Cloudflareの切り戻し条件](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)を確認します。Durable Objectの移行をまたぐと以前の版に戻せない場合があります。設定を `migrations` から `exports` に替える前の版にも、戻せない可能性があります。その場合はクラスと保存先を維持したまま、不調な機能を止める修正を配信します。AI相談だけが不調なら見本の経路を残します。Workerの版を戻しても端末の進み具合や相談の件数は巻き戻りません。復旧後は配信された版の成果物で同じチェックを行います。
