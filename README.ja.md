# Nyanbit（ニャンビット）

[![CI](https://github.com/11gather11/nyanbit/actions/workflows/ci.yml/badge.svg)](https://github.com/11gather11/nyanbit/actions/workflows/ci.yml) [![Release](https://img.shields.io/github/v/release/11gather11/nyanbit)](https://github.com/11gather11/nyanbit/releases/latest)

[猫と遊んで始める](https://nyanbit.11gather11.workers.dev/) · [コースを開く](https://nyanbit.11gather11.workers.dev/ja/map/) · [更新履歴と貢献者](https://nyanbit.11gather11.workers.dev/ja/changelog/) · [English](README.md) · [教育理念](CONCEPT.md) · [カリキュラム案](CURRICULUM.md) · [課題を足す](CONTRIBUTING.md)

猫のもちに朝ごはんをあげた。「あげた」と自分のスマホに記録した。次の当番のユイさんにも、その印は見えるでしょうか。

Nyanbit は、AI もパソコンも初めての人が、身近な困りごとを通してエンジニアの仕事を体験できる無料の Web 教材です。使う人の話を聞き、AI に聞き直し、条件を変えて自分で試します。新しい技術が登場しても、何に役立ち、どこまで任せられるかを自分で判断できることが目標です。

## もちの朝ごはん

日本語は `/ja/first/`、英語は `/en/first/`。猫の絵を押すと始まります。登録も文字入力も要りません。「声で聞く」を押すと日本語の音声が流れます。AI の返事は教材用の見本で、スマホや通信も画面内の模型です。

`pnpm prototype` で `apps/web/dist/ja/Nyanbit.html` と `apps/web/dist/en/Nyanbit.html` を作れます。好きな言語のファイルを一つ、JavaScript が使えるブラウザで開きます。日本語の声はファイルに含まれ、英語の声は対応する端末で使えます。`pnpm build` は出力先を作り直すので、両方作るときは `pnpm prototype` を最後に実行してください。

[初めて試すときの見守り方、教材の設計、音声の更新](docs/first-job.md)

## 最初の作品

日本語の入口は `/` と `/ja/`、英語は `/en/` です。「自分のメモを作る」（`/ja/notebook/`）から、明日使いたいチェックメモを作れます。印の言葉を `stamp = "入れた"` のように一行で変えたり、印をつけた項目を隠すか決めたりできます。「コピーで実験」なら、自分のメモの印を変えずに試せます。

「ブラウザに保存」で残せるメモは、日本語版と英語版で合わせて1枚です。次回はトップの「保存したメモを開く」から。共用のブラウザでは、ほかの人にも内容が見えます。ブラウザのデータを消すと、保存したメモも消えます。

「ファイルに保存」で、全項目と印が入った HTML を持ち帰れます。ブラウザで開くとオフラインで使えます。ファイル自体は書き換わりません。続きを編集するには、教材の「ファイルを開く」で読み込み、もう一度保存します。メモ作りはコースのクリア数に含めていません。

## まちのアプリ工房

「日曜も選んだのに、土曜しか出ない」。この相談を調べるとき、どんな用紙なら原因が分かるでしょう。工房（`/ja/studio/`）では、猫たちの相談を解きながら、自分の用事に使うアプリを作ります。どこから始めても大丈夫です。

- **手を動かして覚える**　最初の5つで、順番、条件、同じ名前の区別、くり返し、保存を試します。入口は `/ja/studio/stamp/` です。
- **AIの案を試す**　`/ja/studio/ready/` で、印をつけ終えたときの動きを比べます。採用した案を自分のチェックメモにも使えます。
- **初めての道具を試す**　検索と受付で、短い説明書を読み、入力を変えて使い分けます。受付は `/ja/studio/form/` です。
- **作って、使って、直す**　`/ja/studio/make/` で、家族の買い物や友だちの予定を聞く「おたずねカード」を作ります。`/ja/studio/deliver/` では新旧の言葉を同じ操作で比べ、どちらを残すか決めます。

各工程には、紙で試す手順と、別の相談を JavaScript で試す練習があります。二案の片方を書き換えたり、自分の入力で見比べたりできます。「猫と暮らそう」の20課題では、必要なところをもう少し練習できます。

工房の記録は、確かめた工程につく印です。作品は「カードをファイルに保存」で持ち帰ります。HTML を開き、同じ画面で相手に選んでもらえます。回答を集計・送信する機能はありません。カードと実験シートの書き込みは、再読み込みで消えます。`/ja/studio/#my-task` から自分用のシートをテキストで保存できます。

## 手元で開く

Node.js 24 と pnpm 12 を用意します。Nix がある場合は、先に `nix develop` を実行すると両方が使えます。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

ターミナルに表示された URL を開くと、猫と遊べます。「コース」から「猫と暮らそう」（`/ja/map/`、英語は `/en/map/`）へ進めます。上から順に進むほか、アプリの困りごと（`/ja/map/#troubles`）やスキル（`/ja/map/#skills`）から課題を探せます。達成記録と変数レッスンの再開位置はこのブラウザに残ります。端末間の同期はありません。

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
