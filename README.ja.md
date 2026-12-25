# Nyanbit

[教材を開く](https://nyanbit.11gather11.workers.dev/)　[開発に参加する](CONTRIBUTING.md)　[English](README.md)

図書館に返した本が、明日の持ち物メモに残っている。どうしたら、今日の記録は残したまま、明日必要な物だけを表示できるだろう。

Nyanbit は、PCもAIも初めての人が、身近な道具を直しながら、エンジニアの仕事を学べる日本語の教材です。最初にするのは、AIに頼む文を選び、返ってきた短いコードを一か所だけ読むことです。

## 今できること

1. [AIの案を試す](https://nyanbit.11gather11.workers.dev/learn/tomorrow)。AIの書いたコードをコピーで動かし、別の持ち物でもうまくいくか確かめて、頼み直します。
2. [PCでファイルを扱う](https://nyanbit.11gather11.workers.dev/learn/files)。見本のコピーだけを変え、閉じて開き直します。スマホで画面の中の練習を選ぶこともできます。
3. [使う人に聞いて直す](https://nyanbit.11gather11.workers.dev/learn/request)。「傘も消して」と言われたら、後で見返すかを聞きます。自分の文で頼み、二つの案を試し、別の相談に応用します。
4. [PCでアプリを動かす](https://nyanbit.11gather11.workers.dev/learn/run)。直したメモを自分のPCで動かし、見出しを変えます。スマホでは画面の中で試せます。

見本だけで最後まで進めます。登録は不要です。第1章の最後と第3章で実際のAIに相談する場合は、架空の例だけを使ってください。送る前に内容を確認できます。続きは同じ端末の同じブラウザに残ります。入力した相談文は、後から開き直すと消えます。

## 教材を作る人へ

[到達目標と全22章の計画](CURRICULUM.md)に、知識のつながり、章ごとの原稿、教え方とその根拠をまとめています。Webで体験できるのは第1部の全3章と第2部の第4章です。

Node.js 24 と pnpm 12 を用意し、リポジトリのルートで次を実行します。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

ターミナルに出たURLを開きます。手元ではAIに接続せず、見本で試せます。[アプリの構成](apps/learn/README.md)、[変更の確かめ方](docs/testing.md)、[配信の仕組み](docs/releasing.md)も参照してください。

コードとコード例は[MIT](LICENSE)、教材の文章とオリジナルの挿絵は[CC BY 4.0](LICENSE-CONTENT.md)で公開しています。
