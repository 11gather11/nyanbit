# Nyanbitで作業を始めるとき

[開発手順](CONTRIBUTING.md)と[教材の設計](CURRICULUM.md)を入口にする。対象はPCやAIに初めて触れる人。第1部の3章と第4章が実装済みで、全体は6部22章を計画している。

- 依頼に関係する章の原稿、[教え方](docs/teaching/chapters.md)、到達目標を先に読む。新しい用語には、誰が何のために使うのかを添える。画面に出す文字と操作を増やす前に、本人が何を判断する場面かを決める。
- 実装は `apps/learn`。章ごとの画面と設定は `src/chapters/<id>/`。教材の本文は `content/docs/` の MDX、用語の説明は `content/glossary.json`、部品が出す文言は Paraglide JS のメッセージファイル（`messages/ja/*.json`）を正本にし、`.tsx` に直書きしない。`docs/curriculum/part-*/README.md` には本文を複製せず、設計と判断ポイントだけを置く。新しい章のID、保存形式、共有ファイルを変更する場合の手順は[アプリの案内](apps/learn/README.md)を参照する。TanStack Startのルート、Paraglide の型、Worker型は自動生成される。
- 検証には架空の値と見本の返事を使う。下書きを保存・記録せず、実際のAIに勝手に送信しない。テストで見た動きと、初めて使う人から得た結果を分けて報告する。
- ルートで `pnpm install --frozen-lockfile`、`pnpm check`、`pnpm test`、`pnpm e2e` を実行できる。[テストの詳細](docs/testing.md)を参照する。リポジトリへの変更と本番反映の境界は[配信手順](docs/releasing.md)にある。
- lint などの違反はコードを直してなくし、抑制コメントや例外を足さない。長くなったファイルは役割の切れ目で分ける。順番に待つ繰り返しには [forEachInOrder](scripts/in-order.ts) を使う。
- 端末から読む記録は Valibot で確かめる。章を公開するときと保存の形を変えるときは、保存された記録をそのまま写してテストに足し、前の記録も消さない。
- 画面は Tailwind CSS 4 で書く。色・文字・余白・角丸は [theme.css](apps/learn/src/styles/theme.css) の変数にし、画面の幅で変わる値もそこで変える。繰り返す部品は [components/ui](apps/learn/src/components/ui)（shadcn/ui の Base UI 版）に置き、使うものだけ足す。部品の見た目は variant に足す。クラスの結合は `@/lib/utils` の `cn`。`text-` で始まる大きさを部品で使うときは、そこにも名前を足す。
- 教材のページ（`/docs`）は [docs.css](apps/learn/src/styles/docs.css)、ほかの画面は `app.css` を読む。色はどちらも `theme.css` の変数を使い、本文に置く部品のクラスは [docs-parts.css](apps/learn/src/styles/docs-parts.css) に `@utility` で足す。
- 教材の小道具（ノート、品物、フォルダなど）だけは [lesson.css](apps/learn/src/styles/lesson.css) に残す。

## ルールと検査の対応表

次の決まりは、`pnpm check`・`pnpm test`・`pnpm e2e` か CI が確かめる。上の箇条書きの決まりは自動では確かめきれないので、読んで判断する。

| ルール                                                                                                                                                    | 強制手段                                                                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 書式を揃え、使われていないコードを残さない                                                                                                                | `vp check --deny-warnings`・`knip`（`pnpm check`）                                                  |
| 綴りの間違いと秘密情報を入れない                                                                                                                          | `typos`・`gitleaks`（`.github/workflows/ci.yml` の `Lint`）                                         |
| lint と型検査の抑制には理由を書き、効いていない lint の抑制を残さない                                                                                     | `nyanbit/require-suppression-reason`・`reportUnusedDisableDirectives`（`vp check --deny-warnings`） |
| 1 ファイルは 500 行まで                                                                                                                                   | `max-lines`（`vp check --deny-warnings`）                                                           |
| 一覧を回すループの中で `await` しない                                                                                                                     | `nyanbit/no-await-per-item`（`vp check --deny-warnings`）                                           |
| テストで実時間待機・手書きのポーリング・現在時刻・描画フレーム待ち・無理由スキップを書かず、`*.test.*` ではループでテストを登録しない                     | `lint/rules/*`（`vp check --deny-warnings`）                                                        |
| Hook を呼ばない関数に `use` を付けず、Effect の中で状態を同期的に更新しない                                                                               | `lint/rules/*`（`vp check --deny-warnings`）                                                        |
| メモ化は React Compiler に任せ、`useMemo`・`useCallback`・`memo` とメモ化の指示を書かない                                                                 | `nyanbit/no-manual-memo`（`vp check --deny-warnings`）                                              |
| React Compiler が変換を諦める部品や Hook を書かない                                                                                                       | `lint/repository.test.js`                                                                           |
| 画面のコードに、`theme.css` にない色、`text-[13px]` のような任意の値（置き場所と大きさは除く）、`style` での見た目の指定、Tailwind にないクラスを書かない | `shadcn/*`（`vp check --deny-warnings`）                                                            |
| `components/ui` の部品を使う側からは、置き場所と大きさのクラスだけを渡す                                                                                  | `shadcn/no-restyle`（`vp check --deny-warnings`）                                                   |
| 自前の CSS は、要素に当たる規則を `@layer` に入れ、Tailwind のクラスより優先させない                                                                      | `lint/repository.test.js`                                                                           |
| 読みにくい色、名前のないボタン、見出しの順番の乱れ、スマホの幅での横はみ出しを残さない                                                                    | `apps/learn/e2e/accessibility.ts`・`apps/learn/e2e/actions.ts`（`pnpm e2e`）                        |
| 第1〜4章の前の形の記録を開けるようにし、読めない記録は本人が選ぶまで上書きしない                                                                          | `apps/learn/e2e/navigation.spec.ts`                                                                 |
| 相談の下書きを `localStorage` に入れず、AIには固定の指示と本人が送った文だけを渡す                                                                        | `apps/learn/e2e/request.spec.ts`・`apps/learn/worker/consult.test.ts`                               |
| AI相談は一つの予算でUTCの1日に50回までにし、失敗しても自動で送り直さない                                                                                  | `apps/learn/worker/consult.test.ts`                                                                 |
| 外部の GitHub Actions はコミット SHA で固定し、Vite+ と `vite-plus-core` の版を揃える                                                                     | `lint/repository.test.js`                                                                           |
| CI の検査は必須の `Check` にまとめ、すべて通った後にだけ本番とリリースの鍵を使う                                                                          | `lint/repository.test.js`                                                                           |
