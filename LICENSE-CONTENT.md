# Content license

[日本語](#日本語)

Nyanbit's code is under the [MIT License](LICENSE). Its lesson content and original pixel artwork are under the [Creative Commons Attribution 4.0 International License (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). The [legal code](https://creativecommons.org/licenses/by/4.0/legalcode) is the binding text. This page only explains which parts it covers.

## What CC BY 4.0 covers

Decide by what the content is, not by the file it lives in. Many source files hold both code and lesson content.

| Content                                                                                                    | License   | Examples                                                                                                                                                   |
| ---------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lesson text learners read: explanations, instructions, questions, hints, feedback and prompts for AI tools | CC BY 4.0 | `CONCEPT.md`, `CURRICULUM.md`, strings in `apps/web/src/lesson/*.en.ts`, `*.ja.ts`, `apps/web/src/experiments/*.text.ts`, `apps/web/src/workshop/lessons/` |
| Original pixel artwork: sprite rows, palettes and the shapes they draw                                     | CC BY 4.0 | `assets/icon.svg`, sprite data in `apps/web/src/components/pixelCat.ts` and `apps/web/src/companion/look.ts`                                               |
| Code: logic, types, styles, tests, build and config                                                        | MIT       | Everything else in those files, and the rest of the repository                                                                                             |
| Code samples shown in lessons and starter code learners edit                                               | MIT       | Example programs in the playground and the cat game template                                                                                               |

Code samples stay under MIT so learners can paste them into their own projects freely.

## What this license does not cover

- **Third-party software.** Dependencies keep their own licenses. The browser runtimes are listed in [runtime notices](apps/web/public/runtime-notices.txt).
- **Learner work.** Code, cat names, notes and saved or downloaded projects you make while using Nyanbit belong to you. Nyanbit claims no rights over them. Parts Nyanbit generated, such as the game template inside a downloaded file, stay under the MIT License.

## How to give attribution

Give the title, the author, a link to the source, a link to the license, and say whether you changed it. For example:

> "Pet the cat three times" lesson text from [Nyanbit](https://github.com/11gather11/nyanbit) by 11gather11, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Translated into Korean and shortened.

For pixel artwork:

> Cat sprite from [Nyanbit](https://github.com/11gather11/nyanbit) by 11gather11, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Recoloured.

## 日本語

Nyanbit のコードは [MIT License](LICENSE) です。レッスンの内容とオリジナルのドット絵は [クリエイティブ・コモンズ 表示 4.0 国際 (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.ja) です。法的に有効なのは[ライセンス本文](https://creativecommons.org/licenses/by/4.0/legalcode.ja)で、このページはどこが対象かを説明するだけです。

### CC BY 4.0 の対象

ファイル単位ではなく、内容で判断します。1 つのソースファイルにコードとレッスンの内容が混ざっていることがよくあります。

- **CC BY 4.0**
  - 学ぶ人が読むレッスンの文章。説明、指示、問い、ヒント、フィードバック、AI に渡す質問文など。例: `CONCEPT.md`、`CURRICULUM.md`、`*.en.ts`・`*.ja.ts`・`*.text.ts`・`apps/web/src/workshop/lessons/` の中の文章
  - オリジナルのドット絵。スプライトの行データ、パレット、それが描く形。例: `assets/icon.svg`、`pixelCat.ts` と `look.ts` のスプライトデータ
- **MIT**
  - ロジック、型、スタイル、テスト、ビルドや設定。上記ファイルの残りの部分と、リポジトリのそれ以外すべて
  - レッスンで見せるコード例と、学ぶ人が書き換えるスターターコード。自分のプロジェクトに自由に貼り付けられるよう MIT にしています

### 対象外のもの

- **第三者のソフトウェア**: 依存パッケージはそれぞれのライセンスに従います。ブラウザで動くランタイムは [runtime notices](apps/web/public/runtime-notices.txt) にまとめています。
- **学ぶ人の作品**: Nyanbit を使って書いたコード、猫の名前、メモ、保存やダウンロードしたプロジェクトはあなたのものです。Nyanbit は権利を主張しません。ダウンロードしたファイルに含まれるゲームのひな形など、Nyanbit が生成した部分は MIT License のままです。

### クレジットの書き方

題名、作者、出典へのリンク、ライセンスへのリンク、変更したかどうかを書いてください。例:

> [Nyanbit](https://github.com/11gather11/nyanbit)(11gather11)のレッスン「猫を3回なでる」の文章を改変して利用しています。ライセンス: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja)。韓国語に翻訳し、一部を短くしました。
