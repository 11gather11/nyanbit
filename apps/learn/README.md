# 教材のサイトを動かす

図書館に返した本が、明日の持ち物に残っている。今日の記録を残しながら、明日も必要な品だけを出すにはどうしたらいいか。トップの「第1章を始める」から入ります。

[起動手順](../../CONTRIBUTING.md)　[原稿と学習目標](../../CURRICULUM.md)　[確認手順](../../docs/testing.md)　[配信](../../docs/releasing.md)

## 章ごとの担当範囲

| 入口              | 実装                                      | 学ぶ人がすること                                                                                                                 |
| ----------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `/learn/tomorrow` | [第1章](src/chapters/tomorrow/Lesson.tsx) | AIの返事のコードを一か所読み、ハンカチや傘で結果を予想して試す。頼み直し、困る物を自分で探す。最後は自分の文で本物のAIに頼める。 |
| `/learn/files`    | [第2章](src/chapters/files/Lesson.tsx)    | 持ち物のコピーだけを「青い傘」に変え、閉じて開き直す。元のファイルも確かめる。                                                   |
| `/learn/request`  | [第3章](src/chapters/request/Lesson.tsx)  | 「傘も消して」と頼んだ人に後で見たいものを聞く。依頼を書き、二つの案を試し、写真の相談にも応用する。                             |
| `/learn/run`      | [第4章](src/chapters/run/Lesson.tsx)      | メモのアプリをPCで動かし、見出しを変えて保存・再読み込みする。サーバーを止めた後も画面が残ることを確かめる。                     |

「もくじ」から各章を直接開けます。Windows と Mac では実ファイルを使えます。操作の結果は本人が確かめます。教材にPC内のファイルを読ませる必要はありません。スマホでは画面の中でコピーや取り消しを試せます。第3章は相手がいなくても進められます。

[原稿のフォルダ](../../docs/curriculum/part-1)にある `見本/持ち物.txt`、`練習/相談.txt`、`ユイさん役.txt` が配布物の原本です。[ビルド](vite.config.ts)がこの3点を `/part-1.zip` にまとめます。第4章で渡す[メモのアプリ](../../docs/curriculum/part-2/nyanbit-memo)は `/part-2.zip`、第7章の[不具合入りのメモ](../../docs/curriculum/part-2/nyanbit-bug)は `/chapter-7.zip`、第9章の[返却メモ](../../docs/curriculum/part-3/nyanbit-return)は `/part-3.zip` になります。本文の手順で直すと動くことは、[単体テスト](src/docs)が確かめます。第4章の「画面の中のPC」は、ファイル、サーバー、ブラウザの状態を[一つの仕組み](src/chapters/run/desk.ts)で管理します。

## 読む教材（/docs）

`/docs` は、順番に読んでも途中から開いても分かる形の教材です。[Fumadocs](https://fumadocs.dev) の部品を TanStack Start の上で使っています。

- 本文は [content/docs](content/docs) の MDX、章の並びは各フォルダの `meta.json` です。
- [glossary.json](content/glossary.json) に言葉を足すと、本文に出てくるその言葉に、説明が開く点線が[自動で付きます](src/docs/remark-terms.ts)。見出し・リンク・コードには付きません。外したいページでは、先頭の `skipTerms` に言葉を並べます。
- `mermaid` のコードは、ビルドのときに[図の絵へ変わります](src/docs/remark-diagrams.ts)。読み上げのために `accTitle:` で図の内容を書きます。
- 途中で試す部品は `src/docs/Try*.tsx` に置き、[mdx.tsx](src/docs/mdx.tsx) に登録します。飛ばしても本文が分かるように書きます。
- [コードを書く広場](src/docs/playground/Playground.tsx)の見本は [content/playground](content/playground) に置きます。書いたコードは `/playground-frame` の[別のサイト扱いの枠](src/routes/playground-frame.ts)で動かし、教材の記録、親のページ、通信に触れさせません。
- 囲み（`Callout`）は猫のひとことになります。「にゃ」は広場の反応だけに使い、説明の文には使いません。
- 直したら、ルートで `pnpm copy:check --file content` を実行して日本語を確かめます。

## URLと進み具合

[ルート](src/routes)はTanStack Startで定義します。サーバーは章と場面の存在を確かめて、見出しと目標を返します。ブラウザはその章の画面を読み込みます。進捗は同じブラウザにだけ残ります。

- [トップ](src/routes/index.tsx) `/` では、初回は「第1章を始める」、再開時は最後に開いた章の「続きから」を出します。章の入口は、その章で最後に見ていた場面へ進みます。
- [学習内容](src/routes/course.tsx) `/course` には、全6部の章を並べます。まだ開けない章は「準備中」と示し、リンクを付けません。
- 実習が次の場面へ進むとURLも変わります。品物の選択や文字入力はその場面の操作です。ブラウザの戻る・進むで選択を一つずつ巻き戻すことはありません。
- [進み具合](src/progress.ts)は章ごとの通過経路、現在地、決められた選択だけです。通っていない結果ページを直接開くと、そのブラウザで再開できる場面を開きます。別の選択で進み直すと、その先の経路を作り直します。章を作り直したときは、使わなくなった場面の名前を章の定義の `retired` に残します。その名前から始まる記録は、章の最初から開きます。その名前のリンクは、今の記録の続きを開きます。
- 別のタブで保存内容が変わったときや記録を読めないときは、本人が上書きを選ぶまで一時的にタブ内に保持します。章のやり直しはその章の記録だけが対象です。
- 相談の下書きは章を離れると消えます。振り返りの自由記述は画面を離れる前にテキストで持ち帰れます。自由記述をURL、履歴のデータ、ローカルストレージに入れません。

## AI相談

第1章の途中までのAIの返事は、教材が用意した見本です。[案の定義](src/chapters/tomorrow/model.ts)から、画面に見せるコードと実際の動きの両方を作ります。

第1章の最後と第3章には、実際のAIに頼める[相談画面](src/part1/AskAI.tsx)があります。どちらも見本で進めます。実際のAIを選ぶと [GET /api/ask](src/routes/api.ask.ts) で受付状況を確認します。本人が内容を見て「この文をAIに送る」を押したとき、相談の種類と文を同じサイトに送ります。架空の例だけを使います。

[サーバー](worker/consult.ts)は[固定の指示](src/consult.ts)と文を Cloudflare Workers AI に渡し、教材で試せる返事だけを返します。第3章で通すのは、用意した選択肢に当てはまる返事です。第1章で通すのは、AIが書いた条件式のうち、[品名と「いつ使うか」を比べる書き方](src/condition.ts)だけです。式はJavaScriptとして実行せず、読み取った条件を教材が当てはめます。返事が不明なときや接続できないときも見本を使えます。

専用の [Durable Object](worker/budget.ts) が保存するのはUTCの日付と件数です。本番と各プレビューでそれぞれ全員合わせて1日50回まで。入力はUTF-16で240単位、出力は最大128トークンです。送信した後で失敗しても枠は戻しません。アプリから自動で再送することもありません。回数制限は金額の上限を保証しません。[料金](https://developers.cloudflare.com/workers-ai/platform/pricing/)と[データの取り扱い](https://developers.cloudflare.com/workers-ai/platform/data-usage/)を参照してください。

## 新しい章を追加する

1. [章別の計画](../../docs/teaching/chapters.md)で、何を本人が決め、どの結果を観察するかを特定します。
2. `src/chapters/<id>/` に [章の定義](src/chapters/tomorrow/chapter.ts) と `Lesson.tsx` を作り、画面の文言は `messages/ja/<id>.json` に置いて [project.inlang/settings.json](project.inlang/settings.json) の `pathPattern` に足します。場面名はURLと保存データに使います。公開した名前を変える場合は既存の記録を読んだときの扱いも決めます。
3. [もくじ](src/course.ts)に章を登録し、同じファイルの `planned` からその題名を外します。トップ、学習内容、実習の「もくじ」が同じ一覧を使います。部と章の並びは[計画](../../docs/curriculum/plan.md)に合わせます。
4. `useChapter` に章の定義、保存する選択のValibotスキーマ、初期値を渡します。決まりや教材データは章内に置き、同じ部の複数章で使うものだけを `src/part1/` などにまとめます。
5. 最初の例でだけ成功する案、条件を変えた場合、途中に戻って別の判断をした場合を[テスト](e2e)に加えます。本人が使った支援と自力で確かめたことを区別します。
