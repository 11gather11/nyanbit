# Nyanbit（ニャンビット）

[English](README.md) · [教育理念](CONCEPT.md) · [カリキュラム案](CURRICULUM.md)

猫の名前を「もち」から「きなこ」に変えたら、名札はどうなる？

Nyanbit は、猫と一緒にソフトウェア開発を学ぶ無料の Web 教材です。最初のレッスンでは、結果を予想してからコードを一行ずつ動かします。猫の名札で仕組みをつかんだら、おもちゃの名前でも試してみましょう。

目標は、AI が今よりはるかに賢くなっても、新しい技術を理解し、使いこなし、自分で判断できるようになること。自分の周りで困っている人を見つけ、その人が使えるアプリを作るところまでを目指します。

AI で作ったアプリがある人は、トップページの「自分のアプリで確かめる」から始められます。プロフィールと過去の投稿に違う名前が出る例で、どこから値を読み出すかを追ってみましょう。

## 手元で開く

Node.js 24 と pnpm 12 を用意します。Nix がある場合は、先に `nix develop` を実行すると両方が使えます。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

ターミナルに表示された URL を開きます。変数のレッスンは日本語と英語で試せます。AI に続きを聞きたいときは、教材と依頼文を確認して普段使う AI にコピーできます。アカウント登録や API キーの設定は不要です。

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
