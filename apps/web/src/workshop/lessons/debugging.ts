import type { CodeLanguage } from '../../lesson/practice'
import type { Locale } from '../../lesson/types'
import { casesPassed, errorOf, harnessLines, quote, type WorkshopLesson } from '../model'

type Cat = readonly [name: string, hungry: boolean]

const words = {
  ja: {
    note: 'AI の提案: おなかがすいた猫にだけおやつをあげる',
    treat: 'におやつ',
    // The first case is the one the AI tried; the bug cannot show there.
    cases: [
      {
        label: 'AIが試した場面',
        cats: [
          ['たま', false],
          ['もち', true],
        ],
      },
      {
        label: '1匹目が空腹',
        cats: [
          ['もち', true],
          ['きなこ', false],
        ],
      },
      {
        label: '2匹とも空腹',
        cats: [
          ['たま', true],
          ['きなこ', true],
        ],
      },
      { label: '猫がいない', cats: [] },
    ],
  },
  en: {
    note: 'AI suggestion: give treats only to hungry cats',
    treat: ': treat',
    cases: [
      {
        label: 'The case the AI tried',
        cats: [
          ['Tama', false],
          ['Mochi', true],
        ],
      },
      {
        label: 'First cat hungry',
        cats: [
          ['Mochi', true],
          ['Kinako', false],
        ],
      },
      {
        label: 'Both cats hungry',
        cats: [
          ['Tama', true],
          ['Kinako', true],
        ],
      },
      { label: 'No cats', cats: [] },
    ],
  },
} as const satisfies Record<
  Locale,
  {
    note: string
    treat: string
    cases: readonly { label: string; cats: readonly Cat[] }[]
  }
>

const giveTreats = (language: CodeLanguage) =>
  language === 'python' ? 'give_treats' : 'giveTreats'

function catList(language: CodeLanguage, cats: readonly Cat[]): string {
  const items = cats.map(([name, hungry]) =>
    language === 'python'
      ? `{"name": ${quote(name)}, "hungry": ${hungry ? 'True' : 'False'}}`
      : `{ name: ${quote(name)}, hungry: ${hungry} }`,
  )
  return `[${items.join(', ')}]`
}

const call = (language: CodeLanguage, cats: readonly Cat[]) =>
  `${giveTreats(language)}(${catList(language, cats)})${language === 'python' ? '' : ';'}`

// The AI's code skips the first cat: its loop starts at 1.
function starter(language: CodeLanguage, locale: Locale): string {
  const { note, treat } = words[locale]
  if (language === 'python')
    return [
      `# ${note}`,
      'def give_treats(cats):',
      '    for i in range(1, len(cats)):',
      '        if cats[i]["hungry"]:',
      `            print(cats[i]["name"] + ${quote(treat)})`,
    ].join('\n')
  return [
    `// ${note}`,
    ...(language === 'ts' ? ['type Cat = { name: string; hungry: boolean };'] : []),
    language === 'ts' ? 'function giveTreats(cats: Cat[]): void {' : 'function giveTreats(cats) {',
    '  for (let i = 1; i < cats.length; i++) {',
    '    if (cats[i].hungry) {',
    `      console.log(cats[i].name + ${quote(treat)});`,
    '    }',
    '  }',
    '}',
  ].join('\n')
}

function sample(language: CodeLanguage, locale: Locale): string {
  const cases = words[locale].cases
  return `${starter(language, locale)}\n${call(language, cases[1].cats)}`
}

function harness(language: CodeLanguage, locale: Locale): string {
  return harnessLines(
    language,
    words[locale].cases.map(({ label, cats }) => ({ label, call: call(language, cats) })),
  )
}

type Hint = 'missing' | 'skipFirst' | 'pastEnd' | 'notHungry' | 'outside' | 'different'

export const debugging: WorkshopLesson<Hint> = {
  slug: 'debugging',
  sample,
  starter,
  harness,
  judge(result, { locale, learnerLines }) {
    const { cases, treat } = words[locale]
    const expected = cases.map(({ cats }) =>
      cats.filter(([, hungry]) => hungry).map(([name]) => `${name}${treat}`),
    )
    const { passed, split } = casesPassed(result, expected)
    const error = errorOf(result)
    const full = cases.map(({ cats }) => cats.map(([name]) => `${name}${treat}`))
    const hint = ((): Hint | undefined => {
      if (error?.kind === 'name' && (error.line ?? 0) > learnerLines) return 'missing'
      if (split.outside.length > 0) return 'outside'
      // Reading past the last cat: a TypeError on undefined in JavaScript, IndexError in Python.
      if (error?.kind === 'type' || error?.name === 'IndexError') return 'pastEnd'
      const fed = split.cases.flatMap((got) => got ?? [])
      if (fed.some((line) => /undefined/.test(line))) return 'pastEnd'
      if (
        split.cases.some((got, i) =>
          got?.some((line) => !expected[i]?.includes(line) && full[i]?.includes(line)),
        )
      )
        return 'notHungry'
      if (
        split.cases.some(
          (got, i) => got && expected[i]?.[0] !== undefined && !got.includes(expected[i][0]),
        )
      )
        return 'skipFirst'
      return passed.every(Boolean) ? undefined : 'different'
    })()
    return { passed, hint }
  },
  text: {
    ja: {
      title: 'AIが書いた間違ったコードを直す',
      summary:
        'AI が書いた「空腹の猫にだけおやつをあげる」コードを本当に動かし、困る場面を見つけてから直す5分のレッスン。4つの場面すべてで確かめる。',
      goal: 'AI のコードを複数の場面で試し、失敗を再現してから直し、直したあとも全部の場面を確かめられる',
      known: [
        '変数と、文字・数・真偽値のちがい',
        'くり返し（for）',
        '関数',
        '配列',
        'オブジェクト',
        '条件分岐（if）',
      ],
      unknown: ['自動テストの書き方', 'デバッガーの使い方'],
      intro:
        'AI に「おなかがすいた猫にだけおやつをあげるコード」をたのんだら、下のコードが返ってきたよ。AI が試した場面ではうまく動いた。でも、ほかの場面でも大丈夫かな？',
      question: '1匹目のもちはおなかがすいている。AI のコードでこの場面を動かすと、何が出るかな？',
      choices: [
        {
          id: 'fed',
          label: 'もちにおやつ',
          expect: { kind: 'line', at: 0, text: 'もちにおやつ' },
        },
        {
          id: 'wrong',
          label: 'きなこにおやつ',
          expect: { kind: 'line', at: 0, text: 'きなこにおやつ' },
        },
        { id: 'nothing', label: '何も出ない', expect: { kind: 'lines', count: 0 } },
      ],
      explain:
        '期待した「もちにおやつ」が出なかった。AI が試したのは、1匹目がおなかをすかせていない場面だけ。だからこの失敗に気づかなかった。下で、どの行が原因かを探して直そう。',
      task: 'まず AI のコードのまま「動かす」を押して、どの場面で困るかを見よう。それから直して、4つの場面すべてで期待どおりにしよう。',
      checks: [
        'AIが試した場面: もちにおやつ',
        '1匹目が空腹: もちにおやつ',
        '2匹とも空腹: 2匹におやつ',
        '猫がいない: 何も出さない',
      ],
      hints: {
        missing: [
          'ページが呼んだ関数が見つからないよ。関数の名前を消したり変えたりしていないかな？',
        ],
        skipFirst: [
          'うまくいった場面と失敗した場面を見比べよう。おやつをもらえなかったのは、並びの何番目の猫？',
          '配列の1匹目は何番だった？ くり返しが何番から数え始めているか、for の行を読んでみよう。',
        ],
        pastEnd: [
          '配列にいない猫を読もうとしたよ。最後の猫は何番？ くり返しが何番まで回るか確かめよう。',
        ],
        notHungry: [
          'おなかがすいていない猫にも、おやつをあげているよ。if の条件が変わっていないかな？',
        ],
        outside: ['ページが呼ぶ前に、もう何かが出ているよ。関数の外に残っている行はないかな？'],
        different: ['おやつの行の形を、AI のコードと1文字ずつ見比べよう。'],
      },
      calls: {
        js: '`cats[i]` は配列の i 番目の猫、`cats.length` は猫の数。番号は 0 から数える。',
        ts: '`type Cat = { … }` と `cats: Cat[]` は注釈。型は外してから動かすので、まちがいは出力で確かめよう。',
        python:
          '`range(a, b)` は a から b の1つ手前まで。`cats[i]["hungry"]` で i 番目の猫の項目を読む。番号は 0 から数える。',
      },
      success:
        'AI が試した場面だけでなく、1匹目・全員・0匹の場面も試したから、まちがいが見つかった。直したあとも、最初にうまくいった場面をもう一度確かめよう。',
      asks: [
        {
          id: 'report',
          label: 'AI への報告文を一緒に考えて',
          request:
            'AI が書いたコードで、うまくいく場面と困る場面を見つけました。修正案はまだ出さずに、AI にどんな場面で何を期待したかを伝える報告文の書き方を一緒に考えてください。',
        },
      ],
    },
    en: {
      title: 'Fix code an AI got wrong',
      summary:
        'A 5-minute lesson: run AI-written code that should give treats only to hungry cats, find the case where it fails, then fix it and check all four cases.',
      goal: 'Try AI code in several cases, reproduce the failure, fix it, and check every case again',
      known: [
        'Variables, text, numbers and true / false',
        'Loops (for)',
        'Functions',
        'Arrays',
        'Objects',
        'Conditions (if)',
      ],
      unknown: ['Writing automated tests', 'Using a debugger'],
      intro:
        'You asked an AI for code that gives treats only to hungry cats, and got the code below. It worked in the case the AI tried. Is it right in the others too?',
      question: 'Mochi, the first cat, is hungry. What does the AI code print in this case?',
      choices: [
        { id: 'fed', label: 'Mochi: treat', expect: { kind: 'line', at: 0, text: 'Mochi: treat' } },
        {
          id: 'wrong',
          label: 'Kinako: treat',
          expect: { kind: 'line', at: 0, text: 'Kinako: treat' },
        },
        { id: 'nothing', label: 'Nothing', expect: { kind: 'lines', count: 0 } },
      ],
      explain:
        'The expected Mochi: treat did not come out. The AI only tried a case where the first cat was not hungry, so it never saw this. Below, find the line that causes it and fix it.',
      task: 'First press Run on the AI code as it is and see which case goes wrong. Then fix it so all four cases come out as expected.',
      checks: [
        'The case the AI tried: Mochi gets a treat',
        'First cat hungry: Mochi gets a treat',
        'Both cats hungry: both get treats',
        'No cats: nothing printed',
      ],
      hints: {
        missing: [
          'The page could not find the function it called. Was its name removed or changed?',
        ],
        skipFirst: [
          'Compare the case that worked with the one that failed. Where in the line-up is the cat that got no treat?',
          'What number was the first cat in the array? Read the for line to see which number the loop starts from.',
        ],
        pastEnd: [
          'The code read a cat that is not in the array. What number is the last cat? Check where the loop stops.',
        ],
        notHungry: ['A cat that is not hungry got a treat. Has the if condition changed?'],
        outside: [
          'Something printed before the page called the function. Is a line left outside it?',
        ],
        different: ['Compare the treat line with the AI code, character by character.'],
      },
      calls: {
        js: '`cats[i]` is the cat at position i and `cats.length` is how many cats there are. Positions count from 0.',
        ts: '`type Cat = { … }` and `cats: Cat[]` are notes. Types are removed before running, so check mistakes in the output.',
        python:
          '`range(a, b)` goes from a up to one before b. `cats[i]["hungry"]` reads a field of the cat at position i. Positions count from 0.',
      },
      success:
        'Trying the first cat, every cat and no cats, not only the case the AI tried, is what found the mistake. After a fix, check the case that worked at first again too.',
      asks: [
        {
          id: 'report',
          label: 'Help me report it to the AI',
          request:
            'I found a case where AI-written code works and a case where it goes wrong. Do not suggest a fix yet. Help me write a report telling the AI which case I tried and what I expected.',
        },
      ],
    },
  },
}
