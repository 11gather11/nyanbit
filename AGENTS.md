# Nyanbitで作業を始めるとき

[開発手順](CONTRIBUTING.md)と[教材の設計](CURRICULUM.md)を入口にする。対象はPCやAIに初めて触れる人。第1部の3章が実装済みで、全体は6部22章を計画している。

- 依頼に関係する章の原稿、[教え方](docs/teaching/chapters.md)、到達目標を先に読む。新しい用語には、誰が何のために使うのかを添える。画面に出す文字と操作を増やす前に、本人が何を判断する場面かを決める。
- 実装は `apps/learn`。章ごとの画面と設定は `src/chapters/<id>/`。新しい章のID、保存形式、共有ファイルを変更する場合の手順は[アプリの案内](apps/learn/README.md)を参照する。TanStack StartのルートとWorker型は自動生成される。
- 検証には架空の値と見本の返事を使う。下書きを保存・記録せず、実際のAIに勝手に送信しない。テストで見た動きと、初めて使う人から得た結果を分けて報告する。
- ルートで `pnpm install --frozen-lockfile`、`pnpm check`、`pnpm test`、`pnpm e2e` を実行できる。[テストの詳細](docs/testing.md)を参照する。リポジトリへの変更と本番反映の境界は[配信手順](docs/releasing.md)にある。
