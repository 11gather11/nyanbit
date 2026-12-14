# Nyanbit に課題を足す

日本語と英語の課題を、GitHub のプルリクエストで一つずつ追加する手順です。課題は必ず両方の言語をそろえて出します。

投稿するコードとコード例には [MIT](LICENSE)、教材の文章とオリジナルのドット絵には [CC BY 4.0](LICENSE-CONTENT.md) が適用されます。自分で作ったものか、この条件で共有できるものを使ってください。

## 1. 先に一文を決める

Issue を開き、「終わった人が、別の場面で何をできるか」を一文で書きます。どのユニットに入るか、どのスキルを使うか、コードを読む課題か書く課題かも添えます。考え方は[レッスン設計](docs/lesson-design.md)にあります。

## 2. 教材のデータを書く

コードを書く課題は `apps/web/src/workshop/lessons/<slug>.ts` の1ファイルにまとまります。既存の `loops.ts` を写して始めると早いです。

- `text.ja` と `text.en` に、題名、目標、既習・未習、予想の選択肢、ヒント、AI へのお願いを書く。
- `sample` と `starter` に、JavaScript・TypeScript・Python の見本と書き始めのコードを返す。
- `judge` で、実行結果から各チェックの合否と、次に見せるヒントを決める。

ヒントには完成したコードを書きません。例に出す名前は架空のものにします。

```ts
export const naps: WorkshopLesson<'none'> = {
  slug: 'naps',
  sample: (language, locale) => say(language, quote(locale === 'ja' ? 'すやすや' : 'zzz')),
  starter: (language) => say(language, quote('')),
  harness: () => '',
  judge: (result) => ({ passed: [printed(result.output) !== ''], hint: undefined }),
  text: { ja: { title: '猫を昼寝させる' /* … */ }, en: { title: 'Let the cat nap' /* … */ } },
}
```

## 3. 登録する

1. `apps/web/src/workshop/slugs.ts` に slug を足す。保存された達成記録はこの slug で読むので、公開後は変えない。
2. `apps/web/src/workshop/guides.ts` の `lessons` に足す。
3. `apps/web/src/lesson/activities.ts` のユニットに、日本語と英語の課題名、コードの扱い、目安の分数、使うスキルの id を足す。新しいスキルは `apps/web/src/lesson/skills.ts` に両言語の名前で足す。マップのステージ番号、スキル索引、クリア数はここから決まる。アプリの症状から引ける課題なら `apps/web/src/lesson/troubles.ts` にも足す。
4. `README.md` と `README.ja.md` の課題表に、それぞれの言語のパスを足す。

型検査が足りない登録を教えてくれます。

## 4. AI 向けの Markdown を読む

`pnpm build` は、同じデータから `apps/web/dist/<ja|en>/lessons/<slug>.md` を書き出します。学ぶ人が AI にコピーする本文です。両方の言語で開き、答えが早く出ていないか、未習の言葉を使っていないかを確かめます。

## 5. 確かめる

```sh
pnpm check
pnpm test
pnpm build
pnpm e2e
```

`apps/web/src/workshop/lessons.test.ts` には、見本の本当の答えと、書き始めから完成させた答えを足します。どちらも本物の処理系で動きます。ブラウザでの操作が必要なときだけ `apps/web/e2e/` にテストを足します。何を残すかは[テスト方針](docs/testing.md)に従います。

スマホ幅で、ひるとよる、日本語と英語の画面を一度ずつ触ってください。

## 学ぶ人の情報を扱わない

学ぶ人が書いたコードや名前を、ページの外へ送る処理は入れません。アクセス解析や外部への通信も足しません。ブラウザに残すのは `apps/web/src/lesson/saved.ts` の達成記録と再開位置だけです。

## 6. プルリクエストを出す

フォークしてブランチを作り、プルリクエストを開きます。説明には、学ぶ人が何をして、どんな結果を確かめたか、どう検証したかを書きます。
