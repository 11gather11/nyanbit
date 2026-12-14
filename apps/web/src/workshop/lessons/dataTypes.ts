import { printed } from '../../lesson/playground'
import type { CodeLanguage } from '../../lesson/practice'
import type { Locale } from '../../lesson/types'
import { errorOf, lines, say, type WorkshopLesson } from '../model'

const words = {
  ja: { name: 'もち', next: '"来年は", age + 1, "さい"', nextLine: '来年は 4 さい' },
  en: { name: 'Mochi', next: '"Next year:", age + 1', nextLine: 'Next year: 4' },
} as const

const typeNames: Readonly<Record<CodeLanguage, readonly string[]>> = {
  js: ['string', 'number', 'boolean'],
  ts: ['string', 'number', 'boolean'],
  python: ['str', 'int', 'bool'],
}

function sample(language: CodeLanguage): string {
  switch (language) {
    case 'js':
      return 'let age = "3";\nconsole.log(age + 1);'
    case 'ts':
      return 'let age: string = "3";\nconsole.log(age + 1);'
    case 'python':
      return 'age = "3"\nprint(age + 1)'
  }
}

// Every value starts in quotes; the TypeScript notes already say what each one should be.
function starter(language: CodeLanguage, locale: Locale): string {
  const { name, next } = words[locale]
  switch (language) {
    case 'js':
    case 'ts': {
      const note = (type: string) => (language === 'ts' ? `: ${type}` : '')
      return [
        `let catName${note('string')} = "${name}";`,
        `let age${note('number')} = "3";`,
        `let hungry${note('boolean')} = "true";`,
        'console.log(typeof catName, typeof age, typeof hungry);',
        say(language, next),
      ].join('\n')
    }
    case 'python':
      return [
        `cat_name = "${name}"`,
        'age = "3"',
        'hungry = "True"',
        'print(type(cat_name).__name__, type(age).__name__, type(hungry).__name__)',
        say(language, next),
      ].join('\n')
  }
}

type Hint = 'name' | 'age' | 'hungry' | 'jsBool' | 'pyBool' | 'next'

export const dataTypes: WorkshopLesson<Hint> = {
  slug: 'data-types',
  sample,
  starter,
  harness: () => '',
  judge(result, { language, locale }) {
    const [types = '', next] = lines(printed(result.output))
    const found = types.split(' ')
    const passed = [
      ...typeNames[language].map((want, i) => found[i] === want),
      next === words[locale].nextLine,
    ]
    const error = errorOf(result)
    if (error?.kind === 'name' && /\btrue\b/i.test(error.message))
      return { passed, hint: language === 'python' ? 'pyBool' : 'jsBool' }
    const order: readonly Hint[] = ['name', 'age', 'hungry', 'next']
    const first = passed.findIndex((ok) => !ok)
    // Adding to the quoted age is what stops Python; its type line already printed above.
    if (error?.kind === 'type') return { passed, hint: 'age' }
    return { passed, hint: first < 0 ? undefined : order[first] }
  },
  text: {
    ja: {
      title: '名前・年齢・お腹の状態を見比べる',
      summary:
        '猫のプロフィールを本物のコードで動かして、文字・数・真偽値（true / false）のちがいを確かめる5分のレッスン。JavaScript・TypeScript・Python で試せる。',
      goal: '引用符で囲んだ数字が「文字」になることを、動かした結果から見分けられる',
      known: [
        '変数に値を入れること',
        'プログラムは上の行から順に動くこと',
        '出力に1行ずつ出ること',
      ],
      unknown: ['くり返し', '関数を自分で作ること', '配列'],
      intro:
        '猫のプロフィールには、名前・年齢・おなかがすいているかの3つがあるよ。どれも同じように見えるけれど、コンピューターの中では種類がちがうんだ。',
      question: '`age` に引用符つきの "3" が入っている。`age + 1` は何を出すかな？',
      choices: [
        { id: 'four', label: '4', expect: { kind: 'line', at: 0, text: '4' } },
        { id: 'joined', label: '31', expect: { kind: 'line', at: 0, text: '31' } },
        { id: 'error', label: 'エラーで止まる', expect: { kind: 'error' } },
      ],
      explain:
        '引用符で囲んだ "3" は数ではなく文字（文字列）。JavaScript と TypeScript は文字の後ろに 1 をつなげて 31 にする。Python は文字と数を足せずにエラーで止まる。言語を切りかえて、両方を見比べてみよう。',
      task: '下のプロフィールを直して、種類の行が「文字・数・真偽値」の順になり、来年の年齢が 4 になるようにしよう。',
      checks: [
        '名前は文字（文字列）',
        '年齢は数',
        'おなかの状態は真偽値（true / false）',
        '来年の年齢が 4 になる',
      ],
      hints: {
        name: ['名前は文字だよ。文字は前と後ろを同じ引用符ではさもう。'],
        age: [
          '年齢が文字のままだよ。数として足し算したいときは、どう書けばいいかな？',
          '引用符ではさむと、中身が数字でも文字になるよ。年齢を入れる行の引用符を見てみよう。',
        ],
        hungry: [
          'おなかの状態が文字のままだよ。はい・いいえの2つだけを持つ値は、引用符なしで書くよ。',
          'JavaScript と TypeScript は true / false、Python は True / False と書く。引用符はいらないよ。',
        ],
        jsBool: ['JavaScript と TypeScript の真偽値は、小文字で true / false と書くよ。'],
        pyBool: ['Python の真偽値は、大文字で始めて True / False と書くよ。'],
        next: ['種類はそろったね。来年の年齢を出す行が、見本と同じ形になっているか見てみよう。'],
      },
      calls: {
        js: '`typeof` は値の種類を名前で出す。文字は `string`、数は `number`、真偽値は `boolean`。',
        ts: '`: number` のような型の注釈は、ここでは外してから動かす。本物の TypeScript なら、`number` と書いたところに `"3"` を入れた時点で、動かす前に教えてくれる。',
        python:
          '`type(値).__name__` は値の種類を名前で出す。文字は `str`、整数は `int`、真偽値は `bool`。',
      },
      success:
        '同じ「3」でも、引用符があれば文字、なければ数。見た目が似ていても、種類によってできることがちがう。',
      asks: [
        {
          id: 'quotes',
          label: '引用符の意味を質問して',
          request:
            '値を引用符で囲むかどうかで、何が変わるのかを確かめたいです。答えは伏せたまま、私が試せる小さな質問を一つずつしてください。',
        },
      ],
    },
    en: {
      title: 'Compare name, age and hunger',
      summary:
        'A 5-minute lesson: run a real cat profile and see how text, numbers and true / false differ. Try it in JavaScript, TypeScript or Python.',
      goal: 'Tell from a real run that digits inside quotes are text',
      known: [
        'Putting a value into a variable',
        'A program runs from the top line down',
        'Each output goes on its own line',
      ],
      unknown: ['Loops', 'Writing your own functions', 'Arrays'],
      intro:
        "A cat's profile has a name, an age and whether it is hungry. They may look alike, but inside the computer they are different kinds of value.",
      question: '`age` holds "3" in quotes. What does `age + 1` print?',
      choices: [
        { id: 'four', label: '4', expect: { kind: 'line', at: 0, text: '4' } },
        { id: 'joined', label: '31', expect: { kind: 'line', at: 0, text: '31' } },
        { id: 'error', label: 'It stops with an error', expect: { kind: 'error' } },
      ],
      explain:
        '"3" in quotes is text (a string), not a number. JavaScript and TypeScript stick 1 onto the end of the text and print 31. Python cannot add text and a number, so it stops with an error. Switch languages and compare.',
      task: 'Fix the profile so the type line reads text, number, true / false in that order, and next year comes out as 4.',
      checks: [
        'The name is text (a string)',
        'The age is a number',
        'Hunger is true / false',
        'Next year is 4',
      ],
      hints: {
        name: ['A name is text. Put the same quote mark before and after it.'],
        age: [
          'The age is still text. How would you write it so it can be added to?',
          'Quotes turn even digits into text. Look at the quotes on the line that sets the age.',
        ],
        hungry: [
          'Hunger is still text. A value that is only ever yes or no is written without quotes.',
          'JavaScript and TypeScript write true / false; Python writes True / False. No quotes.',
        ],
        jsBool: ['In JavaScript and TypeScript, true and false are written in lower case.'],
        pyBool: ['In Python, True and False start with a capital letter.'],
        next: ['The types are right. Check that the line printing next year matches the sample.'],
      },
      calls: {
        js: '`typeof` prints the kind of a value: `string` for text, `number`, and `boolean` for true / false.',
        ts: 'Type notes like `: number` are removed before running here. Real TypeScript would tell you, before running, that `"3"` is not a `number`.',
        python:
          '`type(value).__name__` prints the kind of a value: `str` for text, `int` for whole numbers, `bool` for True / False.',
      },
      success:
        'The same 3 is text with quotes and a number without them. Values that look alike can do different things.',
      asks: [
        {
          id: 'quotes',
          label: 'Quiz me on quotes',
          request:
            'I want to check what changes when a value is in quotes. Keep the answer hidden and ask me one small question at a time that I can try.',
        },
      ],
    },
  },
}
