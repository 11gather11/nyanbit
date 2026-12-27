# Nyanbitの教材を作る人へ

PCもAIも初めての人が、使う人の話を聞き、技術を調べ、AIの提案を読み、試した結果を根拠に変更の責任を引き受けられるようになることを目指しています。

たとえば、明日も必要な物を自動で選ぶメモを作るとします。「本を除く」という案でも、鍵・財布・本の三つならうまくいきます。ハンカチを「今日だけ」にしたときはどうでしょう。本人が別の条件を試し、結果を確かめ、元のメモで使うか判断するところまでが一つの実習です。

## 設計の根拠をたどる

| 確かめたいこと                     | 資料                                                                                                                                                |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| どんな仕事を、どこまで任せるか     | [到達目標と依存図](docs/competencies/README.md)・[知識と技能の一覧](docs/competencies/skills.md)・[担当する仕事の例](docs/competencies/evidence.md) |
| なぜこの順番で学ぶか               | [6部22章の計画](docs/curriculum/plan.md)・[77項目と各章の対応](docs/curriculum/coverage.md)                                                         |
| どこまで説明し、何を本人に任せるか | [教え方](docs/teaching/README.md)・[章ごとの設計](docs/teaching/chapters.md)・[研究の根拠と限界](docs/teaching/evidence.md)                         |
| 初めての人が一人で進めたか         | [観察の手引き](docs/teaching/pilot.md)。実施前の計画です。自動テストの結果と学習効果は分けて扱います。                                              |

## 制作範囲

| 部  | 章     | 学ぶ仕事                                                         | 現在の状態                                                                                                     |
| --- | ------ | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 1   | 01〜03 | 持ち物メモの変更をAIに頼み、使う人の希望と照らす                 | [設計](docs/curriculum/part-1/README.md)・[読む教材](apps/learn/content/docs)・[Web教材](apps/learn/README.md) |
| 2   | 04〜07 | VS Codeで動かし、Gitで変更を見つけ、JavaScriptとテストで確かめる | [読む教材](apps/learn/content/docs)。第4章は[設計](docs/curriculum/part-2/README.md)とWeb教材もある            |
| 3   | 08〜10 | 自分のアプリを作り、別の日に使い直す                             | [読む教材](apps/learn/content/docs)・[返却メモ](docs/curriculum/part-3/nyanbit-return)                         |
| 4   | 11〜14 | 依頼者と集計条件を決め、変更をレビューに出す                     | 設計                                                                                                           |
| 5   | 15〜19 | 複数の人で予約を扱い、記録と権限を守る                           | 設計                                                                                                           |
| 6   | 20〜22 | 勤怠の訂正を担当し、別の人に復旧を引き継ぐ                       | 設計                                                                                                           |

## 設計書とWeb教材

教材の本文の正本は [apps/learn/content/docs/](apps/learn/content/docs/) の MDX です。用語の説明は [glossary.json](apps/learn/content/glossary.json)、画面の部品が出す文言はメッセージファイル（[apps/learn/messages/ja/](apps/learn/messages/ja/)、Paraglide JS）に置きます。`docs/curriculum/part-*/README.md` には本文を複製せず、章ごとの判断ポイント・山場・つまずき対策だけを置きます。

第1部の手引きは [PCの手引き](docs/curriculum/part-1/pc.md) と [別のAIサービスで練習するときの手引き](docs/curriculum/part-1/ai.md) に分かれています。`docs/curriculum/part-1/` にある3個のテキストファイルから、配布用の練習セットを組み立てます。

全体計画（[docs/curriculum/plan.md](docs/curriculum/plan.md)）を打ち合わせで投影したいときだけ [Marp](https://github.com/marp-team/marp) で変換できます。

```sh
bunx @marp-team/marp-cli@4.5.1 docs/curriculum/plan.md -o /tmp/nyanbit-plan.html
```

第4章では、[練習用のメモ](docs/curriculum/part-2/nyanbit-memo)から開発サーバーを起動し、自分が変えた一行とブラウザに出た変化を対応づけます。次に扱う第5章では、その変更をGitで見つけて戻します。教材サイト自体の起動手順は[開発ガイド](CONTRIBUTING.md)にあります。
