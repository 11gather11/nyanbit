# Nyanbit（ニャンビット）

[![CI](https://github.com/11gather11/nyanbit/actions/workflows/ci.yml/badge.svg)](https://github.com/11gather11/nyanbit/actions/workflows/ci.yml) [![Release](https://img.shields.io/github/v/release/11gather11/nyanbit)](https://github.com/11gather11/nyanbit/releases/latest)

[教材を開く](https://nyanbit.11gather11.workers.dev/ja/map/) · [更新履歴と貢献者](https://nyanbit.11gather11.workers.dev/ja/changelog/) · [English](README.md) · [教育理念](CONCEPT.md) · [カリキュラム案](CURRICULUM.md) · [課題を足す](CONTRIBUTING.md)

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

ターミナルに表示された URL を開き、コース「猫と暮らそう」（`/ja/map/`、英語は `/en/map/`）を開きます。上から順に進むほか、アプリの困りごと（`/ja/map/#troubles`）やスキル（`/ja/map/#skills`）から課題を探せます。達成記録と変数レッスンの再開位置はこのブラウザに残ります。端末間の同期はありません。

| 課題                                       | 日本語版のパス                    |
| ------------------------------------------ | --------------------------------- |
| 猫をなでて反応を変える                     | `/ja/lessons/first-steps/`        |
| 名札と写真の順番を入れ替える               | `/ja/lessons/sequence/`           |
| 入力と出力をつなぐ                         | `/ja/lessons/input-output/`       |
| 押す前の状態を比べる                       | `/ja/lessons/state/`              |
| 開き直して保存を確かめる                   | `/ja/lessons/save/`               |
| 猫の名前を一行ずつ追う                     | `/ja/lessons/variables/`          |
| 名前を変える一行を書く                     | `/ja/lessons/variables/#practice` |
| コードを実行して猫を2回呼ぶ                | `/ja/lessons/playground/`         |
| 名前・年齢・お腹の状態を見比べる           | `/ja/lessons/data-types/`         |
| お腹が空いたときだけご飯をあげる           | `/ja/lessons/conditions/`         |
| 回数を決めて、まとめてなでる               | `/ja/lessons/loop-count/`         |
| くり返しの中とあとで回数を比べる           | `/ja/lessons/loop-scope/`         |
| 猫を3回なでる                              | `/ja/lessons/loops/`              |
| 写真アプリの通知を1回にする                | `/ja/lessons/loop-notify/`        |
| お世話の手順を関数にまとめる               | `/ja/lessons/functions/`          |
| 複数の猫をお世話する                       | `/ja/lessons/arrays/`             |
| 猫ごとの名前や性格を管理する               | `/ja/lessons/objects/`            |
| AI の提案が外れる例を探す                  | `/ja/lessons/counterexample/`     |
| AI が書いたコードを4つの場面で確かめて直す | `/ja/lessons/debugging/`          |
| 自分だけの猫育成ゲームを作る               | `/ja/lessons/cat-game/`           |

コードを書く練習では JavaScript、TypeScript、Python から選べます。一行練習では教材が文字列の代入を読み取ります。複数行の課題では、実行ボタンを押すとブラウザが必要な処理系を読み込みます。TypeScript の型検査は行いません。

AI に続きを聞きたいときは、教材と依頼文を確認して普段使う AI にコピーできます。アカウント登録や API キーの設定は不要です。

卒業制作では、ルールを一つ変えて勝つ遊び方と負ける遊び方を試します。ゲームはブラウザに5版まで保存できます。書き出した HTML はオフラインでも遊べて、教材に読み込むと続きを編集できます。ファイルには猫の名前とふりかえりメモも入ります。

## 変更を確認する

```sh
pnpm check
pnpm test
pnpm build
pnpm --filter @nyanbit/web exec playwright install --only-shell chromium
pnpm e2e
```

ビルドした教材は `apps/web/dist` に出力されます。ブラウザテストではこの出力を手元で配信します。どのテストを残すかは[テスト方針](docs/testing.md)を参照してください。

GitHub ホストランナーで検査し、main の検査を通ったビルドを Cloudflare Workers に公開します。

[ブラウザで使う処理系のライセンス表記](apps/web/public/runtime-notices.txt)

## ライセンス

コードと教材内のコード例は [MIT](LICENSE)、教材の文章とオリジナルのドット絵は [CC BY 4.0](LICENSE-CONTENT.md) です。
