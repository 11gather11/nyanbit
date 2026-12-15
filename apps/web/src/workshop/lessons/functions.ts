import type { CodeLanguage } from '../../lesson/practice'
import type { Locale } from '../../lesson/types'
import { casesPassed, errorOf, harnessLines, quote, say, type WorkshopLesson } from '../model'

const words = {
  ja: {
    start: 'お世話をはじめる',
    steps: ['にごはん', 'をなでる', 'におやすみ'],
    sample: ['もち', 'たま'],
    cases: ['もち', 'きなこ'],
  },
  en: {
    start: 'Care time',
    steps: [': food', ': pets', ': good night'],
    sample: ['Mochi', 'Tama'],
    cases: ['Mochi', 'Kinako'],
  },
} as const

const header = (language: CodeLanguage) =>
  ({
    js: 'function care(name) {',
    ts: 'function care(name: string): void {',
    python: 'def care(name):',
  })[language]

function sample(language: CodeLanguage, locale: Locale): string {
  const { start, steps, sample: cats } = words[locale]
  const indent = language === 'python' ? '    ' : '  '
  const body = steps.slice(0, 2).map((step) => indent + say(language, `name + ${quote(step)}`))
  const close = language === 'python' ? '' : '}'
  return [
    header(language),
    ...body,
    close,
    say(language, quote(start)),
    ...cats.map((cat) => call(language, cat)),
  ].join('\n')
}

const call = (language: CodeLanguage, cat: string) =>
  language === 'python' ? `care(${quote(cat)})` : `care(${quote(cat)});`

function starter(language: CodeLanguage, locale: Locale): string {
  const { steps, cases } = words[locale]
  return steps.map((step) => say(language, quote(`${cases[0]}${step}`))).join('\n')
}

function harness(language: CodeLanguage, locale: Locale): string {
  return harnessLines(
    language,
    words[locale].cases.map((cat) => ({
      label: cat,
      call: call(language, cat),
    })),
  )
}

type Hint = 'missing' | 'outside' | 'quotedName' | 'fixedName' | 'steps'

export const functions: WorkshopLesson<Hint> = {
  slug: 'functions',
  sample,
  starter,
  harness,
  judge(result, { locale, learnerLines }) {
    const { steps, cases } = words[locale]
    const expected = cases.map((cat) => steps.map((step) => `${cat}${step}`))
    const { passed, split } = casesPassed(result, expected)
    const all = [...passed, split.outside.length === 0]
    const error = errorOf(result)
    if (error?.kind === 'name' && (error.line ?? 0) > learnerLines)
      return { passed: all, hint: 'missing' }
    if (split.outside.length > 0) return { passed: all, hint: 'outside' }
    if (split.cases.some((got) => got?.some((line) => /\bname\b/.test(line))))
      return { passed: all, hint: 'quotedName' }
    const second = split.cases[1]
    if (second?.some((line) => line.startsWith(cases[0]))) return { passed: all, hint: 'fixedName' }
    if (!passed.every(Boolean)) return { passed: all, hint: 'steps' }
    return { passed: all, hint: undefined }
  },
  text: {
    ja: {
      title: 'お世話の手順をひとまとめにする',
      summary:
        'ごはん・なでる・おやすみの手順に名前をつけて、どの猫にも同じお世話ができる関数を作る5分のレッスン。JavaScript・TypeScript・Python で本当に動かす。',
      goal: '手順を関数にまとめ、渡した名前でくり返し使える',
      known: ['変数と、文字・数のちがい', 'くり返し（for）', 'プログラムは上の行から順に動くこと'],
      unknown: ['配列', 'オブジェクト', '戻り値（return）'],
      intro:
        '猫ごとに同じお世話の行を書くのは大変。手順に「care」という名前をつけておけば、名前を呼ぶだけで同じお世話ができるよ。',
      question: 'この見本を動かすと、最初に出る行はどれかな？',
      choices: [
        {
          id: 'inside',
          label: 'もちにごはん',
          expect: { kind: 'line', at: 0, text: 'もちにごはん' },
        },
        {
          id: 'start',
          label: 'お世話をはじめる',
          expect: { kind: 'line', at: 0, text: 'お世話をはじめる' },
        },
        {
          id: 'param',
          label: 'nameにごはん',
          expect: { kind: 'line', at: 0, text: 'nameにごはん' },
        },
      ],
      explain:
        '関数は作っただけでは動かない。`care("もち")` と呼んだときに、"もち" が name に入って中の行が動く。だから最初は「お世話をはじめる」。呼ぶたびに、渡した名前で同じ手順が動く。',
      task: 'もちのお世話の3行を、名前を受け取る関数 care にまとめよう。ページが下で care を2回呼んで確かめるよ。',
      checks: ['もちのお世話が3行そろう', 'きなこのお世話が3行そろう', '関数の外では何も出さない'],
      hints: {
        missing: [
          'ページが呼んだ care が見つからないよ。上の見本のように、care という名前の関数を作ろう。',
          'JavaScript と TypeScript は function care(name) { … }、Python は def care(name): で作るよ。',
        ],
        outside: [
          'ページが呼ぶ前に、もう何かが出ているよ。関数の外に残っている行はないかな？',
          '関数の中に入れた行は、呼ばれたときだけ動く。出したい行は全部、関数の中へ移そう。',
        ],
        quotedName: [
          '名前のかわりに「name」という文字がそのまま出ているよ。',
          '引用符の中は、書いたとおりの文字になる。name は引用符の外に出して、+ で文字とつなごう。',
        ],
        fixedName: [
          'きなこを呼んだのに、もちの名前が出ているよ。名前を書きこんだままになっていないかな？',
          '渡された名前は name に入っている。名前の文字のかわりに name を使ってみよう。',
        ],
        steps: [
          'お世話の行が足りないか、順番がちがうよ。ごはん・なでる・おやすみの順になっているかな？',
        ],
      },
      calls: {
        js: '`function care(name) { … }` で手順を作り、`care("もち")` で呼ぶ。呼ぶと "もち" が `name` に入る。',
        ts: '`function care(name: string): void` の `string` は「name は文字」という注釈。型は外してから動かす。',
        python:
          '`def care(name):` で手順を作り、`care("もち")` で呼ぶ。中の行はスペース4つで字下げする。',
      },
      success:
        '手順に名前をつけると、呼ぶたびに同じお世話ができる。猫の名前は name で受け取るから、どの猫にも使える。',
      asks: [
        {
          id: 'when',
          label: 'いつ動くのか質問して',
          request:
            '関数の中の行がいつ動くのかを確かめたいです。答えは伏せたまま、私が試せる質問を一つずつしてください。',
        },
      ],
    },
    en: {
      title: 'Bundle the care steps',
      summary:
        'A 5-minute lesson: give the food, pets and good-night steps a name, and make a function that cares for any cat. Run it for real in JavaScript, TypeScript or Python.',
      goal: 'Bundle steps into a function and reuse it with the name you pass in',
      known: ['Variables, text and numbers', 'Loops (for)', 'A program runs from the top down'],
      unknown: ['Arrays', 'Objects', 'Return values (return)'],
      intro:
        'Writing the same care lines for every cat is tiring. Name the steps care, and calling that name does the whole routine.',
      question: 'Which line does this sample print first?',
      choices: [
        {
          id: 'inside',
          label: 'Mochi: food',
          expect: { kind: 'line', at: 0, text: 'Mochi: food' },
        },
        { id: 'start', label: 'Care time', expect: { kind: 'line', at: 0, text: 'Care time' } },
        { id: 'param', label: 'name: food', expect: { kind: 'line', at: 0, text: 'name: food' } },
      ],
      explain:
        'Making a function does not run it. When you call `care("Mochi")`, "Mochi" goes into name and the lines inside run. So Care time comes first. Each call runs the same steps with the name you pass.',
      task: "Bundle Mochi's three care lines into a function care that takes a name. The page calls care twice below to check.",
      checks: [
        "Mochi's three care lines",
        "Kinako's three care lines",
        'Nothing printed outside the function',
      ],
      hints: {
        missing: [
          'The page called care but could not find it. Make a function named care, like the sample above.',
          'JavaScript and TypeScript use function care(name) { … }; Python uses def care(name):.',
        ],
        outside: [
          'Something printed before the page called care. Is a line left outside the function?',
          'Lines inside a function run only when it is called. Move every line to print inside it.',
        ],
        quotedName: [
          'The word name itself came out instead of the cat.',
          'Anything inside quotes prints as written. Keep name outside the quotes and join it to the text with +.',
        ],
        fixedName: [
          "The page called Kinako but Mochi's name came out. Is the name still written in by hand?",
          'The name passed in is in name. Use name instead of the written-out name.',
        ],
        steps: ['A care line is missing or out of order. Is it food, pets, then good night?'],
      },
      calls: {
        js: '`function care(name) { … }` makes the steps and `care("Mochi")` calls them, putting "Mochi" into `name`.',
        ts: 'In `function care(name: string): void`, `string` says name is text. Types are removed before running.',
        python:
          '`def care(name):` makes the steps and `care("Mochi")` calls them. Indent the lines inside by four spaces.',
      },
      success:
        'Once the steps have a name, each call does the same care. The cat comes in through name, so it works for any cat.',
      asks: [
        {
          id: 'when',
          label: 'Quiz me on when it runs',
          request:
            'I want to check when the lines inside a function run. Keep the answer hidden and ask me one question at a time that I can try.',
        },
      ],
    },
  },
}
