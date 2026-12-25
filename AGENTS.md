# Nyanbitで作業を始めるとき

[開発手順](CONTRIBUTING.md)と[教材の設計](CURRICULUM.md)を入口にする。対象はPCやAIに初めて触れる人。第1部の3章と第4章が実装済みで、全体は6部22章を計画している。

- 依頼に関係する章の原稿、[教え方](docs/teaching/chapters.md)、到達目標を先に読む。新しい用語には、誰が何のために使うのかを添える。画面に出す文字と操作を増やす前に、本人が何を判断する場面かを決める。
- 実装は `apps/learn`。章ごとの画面と設定は `src/chapters/<id>/`。新しい章のID、保存形式、共有ファイルを変更する場合の手順は[アプリの案内](apps/learn/README.md)を参照する。TanStack StartのルートとWorker型は自動生成される。
- 検証には架空の値と見本の返事を使う。下書きを保存・記録せず、実際のAIに勝手に送信しない。テストで見た動きと、初めて使う人から得た結果を分けて報告する。
- ルートで `pnpm install --frozen-lockfile`、`pnpm check`、`pnpm test`、`pnpm e2e` を実行できる。[テストの詳細](docs/testing.md)を参照する。リポジトリへの変更と本番反映の境界は[配信手順](docs/releasing.md)にある。
- 書式と lint は Vite+（[vite.config.ts](vite.config.ts)）、自作の規則は [lint](lint)、使われていないコードは knip、綴りは typos、秘密情報は gitleaks で調べる。違反はコードを直してなくし、抑制コメントや例外を足さない。メモ化は React Compiler に任せ、`useMemo`・`useCallback`・`memo` を手で書かない。順番に待つ繰り返しには [forEachInOrder](scripts/in-order.ts) を使う。
- 端末から読む記録は Valibot で確かめる。公開した保存の形を変えるときは、前の形の記録を開くテストを `apps/learn/e2e/navigation.spec.ts` に残す。
- 画面は Tailwind CSS 4 で書く。色・文字・余白・角丸は [theme.css](apps/learn/src/styles/theme.css) の変数にし、画面の幅で変わる値もそこで変える。繰り返す部品は [components/ui](apps/learn/src/components/ui)（shadcn/ui の Base UI 版）に置き、使うものだけ足す。部品の見た目は variant に足し、使う側からは置き場所と大きさだけを渡す。クラスの結合は `@/lib/utils` の `cn`。`text-` で始まる大きさを部品で使うときは、そこにも名前を足す。
- 教材の小道具（ノート、品物、フォルダなど）だけは [lesson.css](apps/learn/src/styles/lesson.css) に残す。CSS は必ず `@layer` に入れる。入れないと Tailwind のクラスより優先される。
