<p align="center">
  <img src="assets/icon.svg" alt="つくりみち" width="128" height="128" />
</p>

# つくりみち

[教材を開く](https://tsukurimichi.11gather11.workers.dev/)　[開発に参加する](CONTRIBUTING.md)　[English](README.md)

つくりみちは、別の仕事をしている人が、Webエンジニアとして働けるようになるための日本語の教材です。AIがコードを書くことが増えても役に立つ、仕組みの理解、良し悪しの判断、何を作るかを決める力を身につけることを目指します。

1つのアプリを、5つの段階で育てます。社内の困りごとを受け付けるアプリです。

1. **触ってみる**：完成したアプリを使い、AIに頼んで変える
2. **画面を作る**：HTML、CSS、JavaScript、Git、TypeScript、React
3. **裏側を作る**：HTTP、API、PostgreSQL、ログイン、権限
4. **仕事の進め方を知る**：要件、テスト、プルリクエスト、レビュー、CI
5. **世に出す**：公開、不具合の調査、バックアップ、作った理由の説明

段階とは別に、[練習](https://tsukurimichi.11gather11.workers.dev/docs/drills)と、1つの技術を掘る[解説](https://tsukurimichi.11gather11.workers.dev/docs/guide)があります。

最後まで一人で進めるかは、初めての人にまだ試してもらっていません。本文のコードが動くことは、自動の試験で確かめています。

## 教材を作る人へ

[教材の設計](CURRICULUM.md)に、ゴール、5つの段階、まだ決めていないことをまとめています。

Node.js 24 と pnpm 12 を用意し、リポジトリのルートで次を実行します。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

ターミナルに出たURLを開きます。[アプリの構成](apps/learn/README.md)、[変更の確かめ方](docs/testing.md)、[配信の仕組み](docs/releasing.md)も参照してください。

コードとコード例は[MIT](LICENSE)、教材の文章とオリジナルの挿絵は[CC BY 4.0](LICENSE-CONTENT.md)で公開しています。
