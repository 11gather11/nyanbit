# Nyanbit（ニャンビット）

[English](README.md) · [教育理念](CONCEPT.md) · [カリキュラム案](CURRICULUM.md)

猫をなでたら、どんな顔をするかな？ 次は反応を自分で選んで、もう一度なでてみよう。

Nyanbit は、猫と一緒にソフトウェア開発を学ぶ無料の Web 教材です。最初はボタンだけで遊べます。名札をつけて写真を撮る順番を試したら、コードを一行ずつ動かして名前の変化を追います。

目標は、AI が今よりはるかに賢くなっても、新しい技術を理解し、使いこなし、自分で判断できるようになること。自分の周りで困っている人を見つけ、その人が使えるアプリを作るところまでを目指します。

AI で作ったアプリがある人は、トップページの「自分のアプリで確かめる」から始められます。プロフィールと過去の投稿に違う名前が出る例で、どこから値を読み出すかを追ってみましょう。

## 手元で開く

Node.js 24 と pnpm 12 を用意します。Nix がある場合は、先に `nix develop` を実行すると両方が使えます。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

ターミナルに表示された URL を開き、学習マップ（`/ja/map/`、英語は `/en/map/`）から好きな課題を選びます。達成記録と変数レッスンの再開位置はこのブラウザに残ります。端末間の同期はありません。

| 課題                         | 日本語版のパス                    |
| ---------------------------- | --------------------------------- |
| 猫をなでて反応を変える       | `/ja/lessons/first-steps/`        |
| 名札と写真の順番を入れ替える | `/ja/lessons/sequence/`           |
| 猫の名前を一行ずつ追う       | `/ja/lessons/variables/`          |
| 名前を変える一行を書く       | `/ja/lessons/variables/#practice` |
| コードを実行して猫を2回呼ぶ  | `/ja/lessons/playground/`         |

最後の2つは JavaScript、TypeScript、Python から選べます。一行練習では教材が文字列の代入を読み取ります。複数行の課題では、実行ボタンを押すとブラウザが必要な処理系を読み込みます。TypeScript の型検査は行いません。

AI に続きを聞きたいときは、教材と依頼文を確認して普段使う AI にコピーできます。アカウント登録や API キーの設定は不要です。

## 変更を確認する

```sh
pnpm check
pnpm test
pnpm build
pnpm --filter @nyanbit/web exec playwright install --only-shell chromium
pnpm e2e
```

ビルドした教材は `apps/web/dist` に出力されます。ブラウザテストではこの出力を手元で配信します。どのテストを残すかは[テスト方針](docs/testing.md)を参照してください。

GitHub Actions は GitHub ホストランナーで検査のみを実行します。Cloudflare Workers の静的アセット用設定を用意していますが、自動公開は行いません。

[ブラウザで使う処理系のライセンス表記](apps/web/public/runtime-notices.txt)
