# Nyanbit のリリースとデプロイ

main に入った変更は、CI を通ったビルドそのものが本番 (https://nyanbit.11gather11.workers.dev) に出る。リリースは Release Please が作る Release PR をマージして切る。そのとき、サイトの更新履歴とクレジット (`apps/web/src/releases.json`) も同じ PR で更新され、マージ後のデプロイでサイトに載る。

## 流れ

1. PR では `CI` ワークフローの `web` ジョブが検査、単体テスト、ビルド、E2E を実行する。Release PR も例外ではない。同じリポジトリのブランチからの PR には、検査済みの `dist` を Artifact `nyanbit-dist` として添付する。フォークからの PR には添付しない。
2. main への push で同じ `web` ジョブが通ると、次の二つが並行して動く。
   - `deploy`: `web` が作った `dist` を Wrangler で本番に出し、スモークテストを実行する。
   - `release`: `release.yml` を呼び、リリース用の GitHub App のトークンで Release Please を動かして Release PR を作成・更新し、`releases.json` に次の版の項目を書き込む。App のトークンで作った PR と push には、ふつうの PR と同じく `web` ジョブが走る。
3. `web` が通った Release PR を squash マージすると、main の CI がもう一度走る。`release` がタグ `vX.Y.Z` と GitHub Release を作り、`deploy` が新しい `releases.json` を含むビルドを本番に出す。

GitHub Release の作成イベントを待つワークフローはない。履歴は Release PR の中で `releases.json` に入るので、マージ後の通常のデプロイだけでサイトに載る。

## 版の決め方

Conventional Commits のコミットから Release Please が決める。PR は squash マージし、PR タイトルがそのまま main のコミットの件名になるので、タイトルを `feat(web): …` のような Conventional Commits の形にする。Release PR のタイトル（`chore(main): release X.Y.Z`）は変えずにマージする。0.x の間は次のとおり。

| コミット                               | 版                                                     |
| -------------------------------------- | ------------------------------------------------------ |
| `feat:`                                | マイナー (0.1.0 → 0.2.0)                               |
| `fix:`、`perf:`、`revert:`             | パッチ (0.1.0 → 0.1.1)                                 |
| `!` 付き、`BREAKING CHANGE:`           | マイナー（`bump-minor-pre-major`。1.0.0 には上げない） |
| `docs:`、`chore:`、`ci:`、`test:` など | 版を上げず、履歴にも載らない                           |

起点は `.release-please-manifest.json` の `0.1.0` と、5577ee8 に打ったタグ `v0.1.0` である。タグが見つからない場合も、`bootstrap-sha` により 5577ee8 より後のコミットだけを対象にする。

## 更新履歴とクレジット

Release Please は `CHANGELOG.md` と GitHub Release の本文を書く（`include-commit-authors` で各行に作者が付く）。`scripts/sync-release-notes.ts` は、Release PR 上の `CHANGELOG.md` から次の版の節を読み、そこに載ったコミットだけを `releases.json` の項目にする。どのコミットを載せるかは Release Please の判断に従い、別の基準を持たない。

- `changes`: 各コミットの件名から `feat(web):` などの接頭辞と末尾の `(#12)` を除いた文。`pr` はそのコミットを main にマージした PR の番号で、直接 push したコミットは `null`。訳がまだないので、`ja` には最初は英語の件名が入る。
- `contributors`: コミットの作者、`Co-authored-by:` の共同作者、PR の作成者、PR 内の各コミットの作者の GitHub ログイン。大文字小文字を区別せずに重複を除き、名前順に並べる。Bot（`type: Bot` と `[bot]`）と削除済みアカウント（`ghost`）は除く。メールアドレスは出力しない。共同作者は GitHub の noreply アドレス（`12345+login@users.noreply.github.com`）のときだけログインが分かるので、それ以外は載らない。
- `date`: Release Please が CHANGELOG の見出しに書いた日付 (UTC)。

コミットや PR の文は誰でも書けるので、制御文字、双方向テキストの上書き文字、改行を取り除き、140 書記素で切る。サイトはこの文をプレーンテキストとして表示し、Markdown や HTML として解釈しない。

### 手で書いた文を残す

- **これから出る版**: Release PR のブランチで `releases.json` の項目を直接編集してよい。`ja` を日本語に訳す、項目や協力者を足す、など。main に新しいコミットが入ると Release Please がブランチを作り直すが、スクリプトは作り直す前の内容を保存しておき、書き戻す。対応づけは PR 番号（PR ごとの順番）で、PR のない行は `en` の文で行う。PR のない行の `en` を書き換えると別の行として扱われ、元の行も戻ってくる。生成された行や協力者を消しても戻ってくるので、消したいものはリリース後に main で直す。
- **出た版**: main の `releases.json` を直接直す。リリース済みの項目をスクリプトは書き換えない。0.1.0 の項目もこれにあたる。
- `CHANGELOG.md` を Release PR 上で直しても、Release Please が作り直すと消える。GitHub Release と CHANGELOG の文を変えたいときは、マージ済み PR の本文に Release Please の `BEGIN_COMMIT_OVERRIDE` / `END_COMMIT_OVERRIDE` を書く。サイトの文はコミットの件名から作るので、こちらは Release PR で直す。

`releases.json` は PR と main のたびに CI がデータ形式を検査する。形式は `{ version, date, changes: [{ ja, en, pr }], contributors }` の配列で、新しい版が先頭に来る。

## 本番デプロイ

`deploy` ジョブは次の条件で動く。

- main への push で、同じ実行の `web` ジョブが成功したときだけ。PR からは動かない。
- `production` 環境で実行する。`CLOUDFLARE_API_TOKEN`（Individual Workers の Editor を nyanbit に限定したトークン）と `CLOUDFLARE_ACCOUNT_ID` はこの環境にだけ置き、デプロイの手順にだけ渡す。
- 同時に一つだけ動く（`concurrency: production`）。順番待ちの間に main が先に進んだら、古いコミットは出さずに終わる。新しいコミットの実行が出す。新しいコミットの CI が落ちた場合は、その前の成功したデプロイが本番に残る。
- 出すのは `web` ジョブがテストした `dist` そのもので、デプロイ用に作り直さない。

デプロイ後、`scripts/smoke.ts` が本番を `dist` と突き合わせる。トップ、日本語と英語のコースマップと更新履歴、各言語でファイル名順に最初のレッスンの Markdown が 200 でバイト単位に一致すること、存在しないパスが 404 で `404.html` を返すことを確かめる。新しい版が行き渡るまで 5 秒おきに最大 12 回試す。

ジョブの Summary には、コミット SHA、Worker のバージョン ID、Worker のバージョンタグ（SHA の先頭 12 文字）、実行の URL、スモークテストの結果が出る。Cloudflare 側のバージョンにも `commit <SHA>` というメッセージが付くので、どちらからでもコミットを辿れる。

## プレビュー

同じリポジトリのブランチからの PR では、CI の実行ページから Artifact `nyanbit-dist` をダウンロードできる（14 日間保存）。手元で見るには、中身を `apps/web/dist` に展開して次を実行する。認証は要らない。

```sh
pnpm --filter @nyanbit/web exec wrangler dev
```

プレビュー用の公開 URL は作らない。PR の実行には本番の権限も秘密情報も渡さない。

## ロールバック

まず main で問題のコミットを revert する。CI が通れば、直した版が通常の手順で本番に出る。本番に出るのは常に main の先頭なので、これが恒久的な戻し方である。

revert の CI を待てないときは、Cloudflare 側で直前の版に戻す。Summary か次のコマンドで戻す先の Worker バージョン ID を確かめる（`wrangler login` 済みの手元で実行する）。

```sh
pnpm --filter @nyanbit/web exec wrangler deployments list
pnpm --filter @nyanbit/web exec wrangler rollback <バージョン ID> --message "rollback: <理由>"
```

Cloudflare ダッシュボードの Workers の Deployments からも戻せる。どちらの場合も、次に main からデプロイされると上書きされるので、main の revert も必ず行う。

出してしまったリリース（タグと GitHub Release）は消さない。直した変更を `fix:` で入れ、次のパッチ版として出す。

## 権限

| ジョブ                 | 権限                                | 秘密情報                                                |
| ---------------------- | ----------------------------------- | ------------------------------------------------------- |
| `web`（PR と main）    | `contents: read`                    | なし                                                    |
| `deploy`（main のみ）  | `contents: read`、`production` 環境 | `CLOUDFLARE_API_TOKEN`、変数 `CLOUDFLARE_ACCOUNT_ID`    |
| `release`（main のみ） | `contents: read`、`release` 環境    | `RELEASE_APP_PRIVATE_KEY`、変数 `RELEASE_APP_CLIENT_ID` |

- すべてのアクションはコミット SHA で固定する。`actions/checkout` は認証情報を残さない（`persist-credentials: false`）。
- `pull_request_target` と `workflow_run` は使わない。リリースは CI からの `workflow_call` でだけ呼ばれ、ジョブ側でも main への push であることを確かめる。
- どちらのワークフローでも `GITHUB_TOKEN` は `contents: read` だけで、書き込みには使わない。`release` ジョブの書き込みはすべて GitHub App のトークンで行う。トークンは `actions/create-github-app-token` がジョブの中で発行し、このリポジトリだけに限り、`contents`、`issues`、`pull-requests` の write だけを持つ。ジョブが終わると取り消される。`issues: write` は、Release Please が `autorelease: pending` などのラベルを作り、付けるために要る。
- App の鍵は `release` 環境にだけ置く。この環境は main からしか使えないので、PR の実行には鍵が渡らない。鍵が読めないときに `GITHUB_TOKEN` で書き込む代替経路は持たない。その場合 `release` ジョブは失敗し、Release PR は作られない。

リポジトリ側で次の設定が要る。

- リリース用の GitHub App を作る。Repository permissions は Contents、Issues、Pull requests を Read and write にし（Metadata は自動で Read-only）、Webhook は無効でよい。このリポジトリにだけインストールする。
- Settings → Environments で `release` 環境を作り、Deployment branches and tags を `main` だけに限る。変数 `RELEASE_APP_CLIENT_ID` に App の Client ID を、秘密情報 `RELEASE_APP_PRIVATE_KEY` に App の秘密鍵（PEM）を置く。Required reviewers は付けない。付けると main への push のたびに `release` ジョブが承認待ちになり、承認するまで Release PR が更新されない。
- Settings → Actions → General の「Allow GitHub Actions to create and approve pull requests」は要らない。Release PR は App が作る。
- main の branch protection（または ruleset）で、PR のマージに `web` チェックの成功を必須にし、マージ方法は squash だけを許す。Release PR にも `web` が自動で走るので、ほかの PR と同じ条件でマージできる。Release PR は同じリポジトリの App が作るので、フォークからの PR のような実行の承認は求められない。
- Settings → Environments → `production` で、デプロイできるブランチを `main` に限り、秘密情報 `CLOUDFLARE_API_TOKEN` と変数 `CLOUDFLARE_ACCOUNT_ID` を置く。

## 制約

- Release PR の `web` は、App が Release PR のブランチに push するたびに走る。Release Please がブランチを作り直したあとにスクリプトが `releases.json` を積むので、一度の main への push で Release PR の CI が二回走ることがある。マージ前に確かめるのは最後のコミットの結果である。
- `releases.json` の書き込みは、読んだ時点のブランチの内容を前提にする。その間に誰かが Release PR に push すると書き込みは失敗する。次の main への push で再び揃うほか、CI の該当ジョブを再実行してもよい。
- 同期が失敗したまま Release PR がマージされても、タグと GitHub Release は作られる。その直後の検証手順が失敗するので気づける。その場合は main で `releases.json` に項目を足す。
- Release Please の CHANGELOG の書式は `scripts/release-notes.test.ts` の例に合わせて読む。`googleapis/release-please-action` を更新するときは、このテストの例を新しい版の出力と見比べる。
- Release Please が書く `CHANGELOG.md` はリポジトリのフォーマッタの書式と合わないので、フォーマッタの対象から外す。`releases.json` はフォーマッタと同じ配置で書き出し、`scripts/fixtures/releases.json` を `vp check` に通すことでずれを検出する。

## 手元での確認

```sh
node --test 'scripts/**/*.test.ts'
pnpm --filter @nyanbit/web exec tsc -p ../../scripts/tsconfig.json
node scripts/sync-release-notes.ts validate apps/web/src/releases.json
```

スクリプトのテストは GitHub API と本番に接続しない。API はテスト内の偽物で、本番は手元の HTTP サーバーで置き換える。
