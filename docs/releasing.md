# つくりみちを配信する

[本番](https://tsukurimichi.11gather11.workers.dev/)では、一つのCloudflare WorkerがTanStack Startのページを配信します。実行する手順は[CIの定義](../.github/workflows/ci.yml)で確認できます。

## PRを出す前

通常の開発には[ローカルのビルドと操作試験](testing.md)を使います。配信する構成を検証するときは、リポジトリのルートで次を実行します。

```sh
VITE_BUILD_REVISION="$(git rev-parse HEAD)" pnpm build:deploy
pnpm --filter @tsukurimichi/learn exec cf deploy --prebuilt --no-provision --dry-run
```

外部プレビューの公開が必要なときだけ、権限のある人が下の例の `PREVIEW_NAME` に担当ごとに決めた名前を設定して実行します。同じ名前は同じプレビューを更新します。公開してよい原稿だけを使ってください。

```sh
VITE_BUILD_REVISION="$(git rev-parse HEAD)" pnpm --filter @tsukurimichi/learn exec cf previews deploy --preview-name "$PREVIEW_NAME"
```

確認が終わったら消します。

```sh
pnpm --filter @tsukurimichi/learn exec cf previews delete "$PREVIEW_NAME" --worker tsukurimichi
```

本番への切り替えはmainのCIで行います。

## GitHub Actionsでの流れ

1. PRでは、Node.js 24とリポジトリ指定のpnpmを使い、依存を固定してインストールした上で、検査を分けて動かします。`Lint` は静的検査と秘密情報・綴りの検査、`Test` は単体試験、`Test Web` は配信用ビルドとChromiumでの操作試験を担当します。`Test Web` は2つに分かれ、それぞれが同じコミットをビルドして試験の半分を受け持ちます。同じリポジトリのPRとmainでは、1つ目が `apps/learn/.cloudflare/output` を `tsukurimichi-output` に保存します。最後の `Check` は、すべてが成功し、2つのビルドの中身が一致したときだけ通ります。マージに必須の検査は `Check` です。
2. mainに入ると、そのコミットでも同じ検査が走ります。`Check` が成功したら `Deploy production site` と `Prepare and publish release` が別々に進みます。後からmainが更新された場合、両ジョブは開始時の照合で古いコミットを見送ります。
3. `Deploy production site` は `production` 環境の `CLOUDFLARE_ACCOUNT_ID` と `CLOUDFLARE_API_TOKEN` を使います。操作試験を通った `tsukurimichi-output` を `cf deploy --prebuilt` で配信し、実際のURLを確かめます。Summaryにはコミット、Workerのバージョン、確認結果が残ります。
4. `Prepare and publish release` は `release` 環境の `RELEASE_APP_CLIENT_ID` と `RELEASE_APP_PRIVATE_KEY` でRelease Pleaseを実行します。リリース用PRの作成・更新と、そのマージ後のタグやGitHub Releaseの作成を担当します。サイトはリリース用PRのマージを待たずに更新されます。

両環境へのアクセスはmainに制限します。設定値をローカルのファイルやPR本文に書かないでください。

## 配信と復旧の確認

[配信チェック](../scripts/smoke.ts)はトップと教材のページの `X-Tsukurimichi-Revision` が対象コミットと一致するかを調べ、存在しないページ、画像、配るZIP、JavaScriptとCSSも確認します。配信直後はURLごとに反映時刻が異なることがあります。全体で60秒の猶予を取り、未反映や取得失敗があったURLだけを再確認します。手元で再確認する場合は、その実行の成果物を展開し、下の引数にサイトURL、展開先の `v1/workers/default/assets` ディレクトリ、コミットの完全なSHAを渡します。

```sh
node scripts/smoke.ts "$SITE_URL" "$CLIENT_DIRECTORY" "$COMMIT_SHA"
```

配信後にチェックが失敗しても、すでに利用者に新しい版が届いていることがあります。Summaryで対象の版を確認し、失敗したURLと返ってきた版を調べます。画面を開いて、広場でコードが動くかも確かめます。

原則として問題を直すPRを作り、CIから再配信します。緊急時は[Cloudflareの切り戻し条件](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)を確認します。Durable Objectの移行をまたぐと以前の版に戻せない場合があります。復旧後は配信された版の成果物で同じチェックを行います。
