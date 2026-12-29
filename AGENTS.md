# つくりみちで作業を始めるとき

[開発手順](CONTRIBUTING.md)と[教材の設計](CURRICULUM.md)を入口にする。別の仕事をしている人が、Webエンジニアとして働けるようになるための教材。前の教材はすべて消したので、履歴にある前の題材や章立てを土台にしない。

- 内容を書く前に、教材の設計で「まだ決めていないこと」を確かめ、決まっていないことはユーザーに聞く。新しい用語には、誰が何のために使うのかを添える。
- 実装は `apps/learn`。教材の本文は `content/docs/` の MDX、用語の説明は `content/glossary.json`、部品が出す文言は Paraglide JS のメッセージファイル（`messages/ja/ui.json`）を正本にし、`.tsx` に直書きしない。設計書に本文を複製しない。TanStack Startのルート、Paraglide の型、Worker型は自動生成される。
- 段階2から5の本文のコードは、学ぶ人が作るアプリの正本。題名の書き方と、組み立てる仕組みは[アプリの案内](apps/learn/README.md)にある。
- 検証には架空の値を使う。テストで見た動きと、初めて使う人から得た結果を分けて報告する。
- ルートで `pnpm install --frozen-lockfile`、`pnpm check`、`pnpm test`、`pnpm e2e` を実行できる。[テストの詳細](docs/testing.md)を参照する。リポジトリへの変更と本番反映の境界は[配信手順](docs/releasing.md)にある。
- lint などの違反はコードを直してなくし、抑制コメントや例外を足さない。長くなったファイルは役割の切れ目で分ける。順番に待つ繰り返しには [forEachInOrder](scripts/in-order.ts) を使う。
- 端末や通信から届く値は Valibot で確かめる。
- ボタンや入力欄などの部品は、shadcn/ui のコードを [components/ui](apps/learn/src/components/ui) に入れ、つくりみちの見た目に書き換えて使う。足すときは `apps/learn` で `pnpm dlx shadcn@latest add 部品名`。見た目を変えたいときは、使う側ではなく部品の側に種類（variant）を足す。
- 画面は Tailwind CSS 4 で書く。色・文字・角丸は [theme.css](apps/learn/src/styles/theme.css) の変数にし、使わなくなったら消す。教材の部品のクラスは [docs-parts.css](apps/learn/src/styles/docs-parts.css) に `@utility` で足す。クラスの結合は `@/lib/utils` の `cn`。

## ルールと検査の対応表

次の決まりは、`pnpm check`・`pnpm test`・`pnpm e2e` か CI が確かめる。上の箇条書きの決まりは自動では確かめきれないので、読んで判断する。

| ルール                                                                                                                                                    | 強制手段                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 書式を揃え、使われていないコードを残さない                                                                                                                | `vp check --deny-warnings`・`knip`（`pnpm check`）                                                       |
| 綴りの間違いと秘密情報を入れない                                                                                                                          | `typos`・`gitleaks`（`.github/workflows/ci.yml` の `Lint`）                                              |
| lint と型検査の抑制には理由を書き、効いていない lint の抑制を残さない                                                                                     | `tsukurimichi/require-suppression-reason`・`reportUnusedDisableDirectives`（`vp check --deny-warnings`） |
| 1 ファイルは 500 行まで                                                                                                                                   | `max-lines`（`vp check --deny-warnings`）                                                                |
| 一覧を回すループの中で `await` しない                                                                                                                     | `tsukurimichi/no-await-per-item`（`vp check --deny-warnings`）                                           |
| テストで実時間待機・手書きのポーリング・現在時刻・描画フレーム待ち・無理由スキップを書かず、`*.test.*` ではループでテストを登録しない                     | `lint/rules/*`（`vp check --deny-warnings`）                                                             |
| Hook を呼ばない関数に `use` を付けず、Effect の中で状態を同期的に更新しない                                                                               | `lint/rules/*`（`vp check --deny-warnings`）                                                             |
| メモ化は React Compiler に任せ、`useMemo`・`useCallback`・`memo` とメモ化の指示を書かない                                                                 | `tsukurimichi/no-manual-memo`（`vp check --deny-warnings`）                                              |
| React Compiler が変換を諦める部品や Hook を書かない                                                                                                       | `lint/repository.test.js`                                                                                |
| 画面のコードに、`theme.css` にない色、`text-[13px]` のような任意の値（置き場所と大きさは除く）、`style` での見た目の指定、Tailwind にないクラスを書かない | `shadcn/*`（`vp check --deny-warnings`）                                                                 |
| 自前の CSS は、要素に当たる規則を `@layer` に入れ、Tailwind のクラスより優先させない                                                                      | `lint/repository.test.js`                                                                                |
| 読みにくい色、名前のないボタン、見出しの順番の乱れ、スマホの幅での横はみ出しを残さない                                                                    | `apps/learn/e2e/accessibility.ts`・`apps/learn/e2e/actions.ts`（`pnpm e2e`）                             |
| 本文のコードを順番に当てはめると、型検査とテストが通り、書いたとおりに動く                                                                                | `scripts/lesson-app.ts`（`pnpm build`）・`apps/learn/e2e/app.spec.ts`                                    |
| 使っていない文言と、色や大きさの変数を残さない                                                                                                            | `lint/repository.test.js`                                                                                |
| 外部の GitHub Actions はコミット SHA で固定し、Vite+ と `vite-plus-core` の版を揃える                                                                     | `lint/repository.test.js`                                                                                |
| CI の検査は必須の `Check` にまとめ、すべて通った後にだけ本番の鍵を使う                                                                                    | `lint/repository.test.js`                                                                                |
