import type { CodeLanguage } from '../../lesson/practice'
import type { Locale } from '../../lesson/types'
import { casesPassed, errorOf, harnessLines, quote, say, type WorkshopLesson } from '../model'

const words = {
  ja: {
    sample: ['もち', 'たま', 'きなこ'],
    feed: 'にごはん',
    cases: [
      { label: '2匹', cats: ['もち', 'たま'] },
      { label: '3匹', cats: ['きなこ', 'しらたま', 'あずき'] },
      { label: '0匹', cats: [] },
    ],
  },
  en: {
    sample: ['Mochi', 'Tama', 'Kinako'],
    feed: ': food',
    cases: [
      { label: '2 cats', cats: ['Mochi', 'Tama'] },
      { label: '3 cats', cats: ['Kinako', 'Shiratama', 'Azuki'] },
      { label: '0 cats', cats: [] },
    ],
  },
} as const

const list = (cats: readonly string[]) => `[${cats.map(quote).join(', ')}]`
const feedAll = (language: CodeLanguage) => (language === 'python' ? 'feed_all' : 'feedAll')

function sample(language: CodeLanguage, locale: Locale): string {
  const cats = list(words[locale].sample)
  const length = language === 'python' ? 'len(cats)' : 'cats.length'
  const declare = {
    js: `const cats = ${cats};`,
    ts: `const cats: string[] = ${cats};`,
    python: `cats = ${cats}`,
  }[language]
  return [declare, say(language, length), say(language, 'cats[1]')].join('\n')
}

function starter(language: CodeLanguage, locale: Locale): string {
  const line = say(language, `cats[0] + ${quote(words[locale].feed)}`)
  switch (language) {
    case 'js':
      return `function feedAll(cats) {\n  ${line}\n}`
    case 'ts':
      return `function feedAll(cats: string[]): void {\n  ${line}\n}`
    case 'python':
      return `def feed_all(cats):\n    ${line}`
  }
}

function harness(language: CodeLanguage, locale: Locale): string {
  return harnessLines(
    language,
    words[locale].cases.map(({ label, cats }) => ({
      label,
      call: `${feedAll(language)}(${list(cats)})${language === 'python' ? '' : ';'}`,
    })),
  )
}

type Hint = 'missing' | 'onlyFirst' | 'pastEnd' | 'empty' | 'tooMany' | 'outside' | 'different'

export const arrays: WorkshopLesson<Hint> = {
  slug: 'arrays',
  sample,
  starter,
  harness,
  judge(result, { locale, learnerLines }) {
    const { cases, feed } = words[locale]
    const expected = cases.map(({ cats }) => cats.map((cat) => `${cat}${feed}`))
    const { passed, split } = casesPassed(result, expected)
    const error = errorOf(result)
    const hint = ((): Hint | undefined => {
      if (error?.kind === 'name' && (error.line ?? 0) > learnerLines) return 'missing'
      if (split.outside.length > 0) return 'outside'
      const reached = split.cases.map((got, i) => ({ got, want: expected[i] ?? [] }))
      if (reached.some(({ got, want }) => got && want.length > 1 && got.length === 1))
        return 'onlyFirst'
      const first = passed.findIndex((ok) => !ok)
      const got = split.cases[first]
      const want = expected[first] ?? []
      const fedAll = got !== undefined && want.every((line, i) => got[i] === line)
      const stoppedHere = first === split.cases.filter((found) => found !== undefined).length - 1
      if (
        fedAll &&
        want.length &&
        (got?.[want.length] === `undefined${feed}` || (stoppedHere && error?.name === 'IndexError'))
      )
        return 'pastEnd'
      // Reading cats[0] of an empty list: undefined in JavaScript, IndexError in Python.
      const empty = split.cases[2]
      if (empty?.includes(`undefined${feed}`) || error?.name === 'IndexError') return 'empty'
      if (
        reached.some(
          ({ got, want }) =>
            got && got.length > want.length && got.every((line) => want.includes(line)),
        )
      )
        return 'tooMany'
      return passed.every(Boolean) ? undefined : 'different'
    })()
    return { passed, hint }
  },
  text: {
    ja: {
      title: '複数の猫をお世話する',
      summary:
        '何匹いても、配列とくり返しで全員にごはんをあげる5分のレッスン。2匹・3匹・0匹の3つの場面を、本物のコードで確かめる。',
      goal: '配列の中身を1つずつ取り出して、何匹でも同じ手順を動かせる',
      known: ['変数と、文字・数のちがい', 'くり返し（for）', '関数を作って呼ぶこと'],
      unknown: ['オブジェクト', '戻り値（return）', '配列の並べかえ'],
      intro:
        '猫が何匹いても、名前を1つの「配列」にまとめておけば、くり返しで1匹ずつお世話できるよ。まずは配列の番号の数え方から。',
      question: '2行目の `cats[1]` には、どの名前が出るかな？',
      choices: [
        { id: 'first', label: 'もち', expect: { kind: 'line', at: 1, text: 'もち' } },
        { id: 'second', label: 'たま', expect: { kind: 'line', at: 1, text: 'たま' } },
        { id: 'third', label: 'きなこ', expect: { kind: 'line', at: 1, text: 'きなこ' } },
      ],
      explain:
        '配列の番号は 0 から数える。`cats[0]` がもち、`cats[1]` がたま。1行目の 3 は、中に入っている数（JavaScript は `cats.length`、Python は `len(cats)`）。',
      task: 'feedAll が、配列にいる猫みんなに1行ずつごはんをあげるようにしよう（Python は feed_all）。ページが2匹・3匹・0匹の配列で確かめるよ。',
      checks: ['2匹: みんなにごはん', '3匹: みんなにごはん', '0匹: 何も出さない'],
      hints: {
        missing: [
          'ページが呼んだ関数が見つからないよ。関数の名前を消したり変えたりしていないかな？',
        ],
        onlyFirst: [
          '1匹目にしかごはんが届いていないよ。前に習ったくり返しで、配列の猫を1匹ずつ取り出そう。',
          'for … of（Python は for … in）を使うと、配列から1匹ずつ取り出せるよ。コードの下の説明も読んでみよう。',
        ],
        pastEnd: [
          'いない猫にまでごはんをあげようとしているよ。くり返しが1周多いみたい。',
          '番号は 0 から数えるので、最後の猫の番号は匹数より1つ小さい。くり返しが止まる位置を見直そう。',
        ],
        empty: [
          '0匹の配列で、いない猫を読もうとしているよ。番号で決め打ちせず、いる猫の分だけくり返そう。',
        ],
        tooMany: [
          '同じ猫に何回もごはんをあげていないかな？ くり返しの中に、もう一つくり返しがないか見てみよう。',
        ],
        outside: ['ページが呼ぶ前に、もう何かが出ているよ。関数の外に残っている行はないかな？'],
        different: ['ごはんの行の形を、見本と1文字ずつ見比べよう。'],
      },
      calls: {
        js: '`for (const cat of cats) { … }` は、配列 `cats` から1匹ずつ `cat` に入れてくり返す。',
        ts: '`cats: string[]` は「文字の配列」という注釈。型は外してから動かす。',
        python: '`for cat in cats:` は、リスト `cats` から1匹ずつ `cat` に入れてくり返す。',
      },
      success:
        '配列とくり返しを組み合わせると、2匹でも3匹でも0匹でも、同じ書き方で全員をお世話できる。',
      asks: [
        {
          id: 'index',
          label: '番号の数え方を質問して',
          request:
            '配列の何番目に何が入っているか、自分で数えられるようになりたいです。答えは伏せたまま、確かめる質問を一つずつしてください。',
        },
      ],
    },
    en: {
      title: 'Care for several cats',
      summary:
        'A 5-minute lesson: feed every cat, however many, with an array and a loop. Check it with real code for 2 cats, 3 cats and none.',
      goal: 'Take items out of an array one at a time and run the same steps for any number of them',
      known: ['Variables, text and numbers', 'Loops (for)', 'Making and calling a function'],
      unknown: ['Objects', 'Return values (return)', 'Sorting arrays'],
      intro:
        'However many cats there are, keep their names together in one array and a loop can care for them one by one. First, how array positions are counted.',
      question: 'Which name does `cats[1]` print on the second line?',
      choices: [
        { id: 'first', label: 'Mochi', expect: { kind: 'line', at: 1, text: 'Mochi' } },
        { id: 'second', label: 'Tama', expect: { kind: 'line', at: 1, text: 'Tama' } },
        { id: 'third', label: 'Kinako', expect: { kind: 'line', at: 1, text: 'Kinako' } },
      ],
      explain:
        'Array positions count from 0. `cats[0]` is Mochi and `cats[1]` is Tama. The 3 on the first line is how many there are (`cats.length` in JavaScript, `len(cats)` in Python).',
      task: 'Make feedAll feed every cat in the array, one line each (feed_all in Python). The page checks it with 2 cats, 3 cats and none.',
      checks: ['2 cats: everyone fed', '3 cats: everyone fed', '0 cats: nothing printed'],
      hints: {
        missing: [
          'The page could not find the function it called. Was its name removed or changed?',
        ],
        onlyFirst: [
          'Only the first cat was fed. Use the loop you learned to take the cats out one at a time.',
          'for … of (for … in in Python) takes the items out one at a time. Read the note under the code too.',
        ],
        pastEnd: [
          'The code tries to feed a cat that is not there. The loop goes one round too many.',
          'Positions count from 0, so the last cat sits one below the number of cats. Check where the loop stops.',
        ],
        empty: [
          'With no cats, the code still reads a cat that is not there. Do not pick a position; loop over the cats that exist.',
        ],
        tooMany: ['Is the same cat fed more than once? Check for a loop inside the loop.'],
        outside: [
          'Something printed before the page called the function. Is a line left outside it?',
        ],
        different: ['Compare the food line with the sample, character by character.'],
      },
      calls: {
        js: '`for (const cat of cats) { … }` puts each item of `cats` into `cat` in turn.',
        ts: '`cats: string[]` says it is an array of text. Types are removed before running.',
        python: '`for cat in cats:` puts each item of the list `cats` into `cat` in turn.',
      },
      success: 'An array plus a loop cares for 2 cats, 3 cats or none, all written the same way.',
      asks: [
        {
          id: 'index',
          label: 'Quiz me on positions',
          request:
            'I want to be able to count which position holds what in an array. Keep the answer hidden and ask me one question at a time.',
        },
      ],
    },
  },
}
