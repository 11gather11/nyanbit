import type { CodeLanguage } from '../../lesson/practice'
import type { Locale } from '../../lesson/types'
import { casesPassed, errorOf, harnessLines, quote, say, type WorkshopLesson } from '../model'

type CatInfo = { readonly name: string; readonly mood: string; readonly toy: string }

const words = {
  ja: {
    sample: { name: 'もち', mood: 'あまえんぼう', now: 'ねむい' },
    cats: [
      { name: 'もち', mood: 'あまえんぼう', toy: 'けいと' },
      { name: 'たま', mood: 'こわがり', toy: 'ボール' },
    ],
    line: (cat: CatInfo) => `${cat.name}は${cat.mood}。すきなものは${cat.toy}`,
  },
  en: {
    sample: { name: 'Mochi', mood: 'cuddly', now: 'sleepy' },
    cats: [
      { name: 'Mochi', mood: 'cuddly', toy: 'yarn' },
      { name: 'Tama', mood: 'shy', toy: 'the ball' },
    ],
    line: (cat: CatInfo) => `${cat.name} is ${cat.mood} and loves ${cat.toy}`,
  },
} as const

const read = (language: CodeLanguage, key: string) =>
  language === 'python' ? `cat[${quote(key)}]` : `cat.${key}`

function literal(language: CodeLanguage, fields: Readonly<Record<string, string | number>>) {
  const entries = Object.entries(fields).map(([key, value]) =>
    language === 'python'
      ? `${quote(key)}: ${JSON.stringify(value)}`
      : `${key}: ${JSON.stringify(value)}`,
  )
  return language === 'python' ? `{${entries.join(', ')}}` : `{ ${entries.join(', ')} }`
}

function sample(language: CodeLanguage, locale: Locale): string {
  const { name, mood, now } = words[locale].sample
  const cat = literal(language, { name, age: 3, mood })
  const show = say(language, `${read(language, 'name')}, ${read(language, 'mood')}`)
  switch (language) {
    case 'js':
      return [`const cat = ${cat};`, `cat.mood = ${quote(now)};`, show].join('\n')
    case 'ts':
      return [
        'type Cat = { name: string; age: number; mood: string };',
        `const cat: Cat = ${cat};`,
        `cat.mood = ${quote(now)};`,
        show,
      ].join('\n')
    case 'python':
      return [`cat = ${cat}`, `cat["mood"] = ${quote(now)}`, show].join('\n')
  }
}

// It prints the first cat's sentence word for word, so it is right for one cat only.
function starter(language: CodeLanguage, locale: Locale): string {
  const { cats, line } = words[locale]
  const first = cats[0]
  const body = say(language, quote(line(first)))
  switch (language) {
    case 'js':
      return `function introduce(cat) {\n  ${body}\n}`
    case 'ts':
      return `type Cat = { name: string; mood: string; toy: string };\nfunction introduce(cat: Cat): void {\n  ${body}\n}`
    case 'python':
      return `def introduce(cat):\n    ${body}`
  }
}

function harness(language: CodeLanguage, locale: Locale): string {
  return harnessLines(
    language,
    words[locale].cats.map((cat) => ({
      label: cat.name,
      call: `introduce(${literal(language, cat)})${language === 'python' ? '' : ';'}`,
    })),
  )
}

type Hint = 'missing' | 'fixed' | 'missingKey' | 'outside' | 'different'

export const objects: WorkshopLesson<Hint> = {
  slug: 'objects',
  sample,
  starter,
  harness,
  judge(result, { locale, learnerLines }) {
    const { cats, line } = words[locale]
    const { passed, split } = casesPassed(
      result,
      cats.map((cat) => [line(cat)]),
    )
    const error = errorOf(result)
    const printedLines = split.cases.flatMap((got) => got ?? [])
    const hint = ((): Hint | undefined => {
      if (error?.kind === 'name' && (error.line ?? 0) > learnerLines) return 'missing'
      if (split.outside.length > 0) return 'outside'
      if (error?.name === 'KeyError' || printedLines.some((got) => /undefined/.test(got)))
        return 'missingKey'
      if (split.cases[1]?.some((got) => got.startsWith(cats[0].name))) return 'fixed'
      return passed.every(Boolean) ? undefined : 'different'
    })()
    return { passed, hint }
  },
  text: {
    ja: {
      title: '猫ごとの名前や性格を管理する',
      summary:
        '名前・性格・すきなものを1匹ずつまとめて持つ「オブジェクト」を使い、どの猫でも紹介文を作る5分のレッスン。JavaScript・TypeScript・Python で本当に動かす。',
      goal: '名前つきの項目をまとめて持ち、渡された猫から必要な項目を読める',
      known: ['変数と、文字・数のちがい', 'くり返し（for）', '関数を作って呼ぶこと', '配列'],
      unknown: ['クラス', '戻り値（return）', 'データの保存'],
      intro:
        '猫には名前のほかに、性格やすきなものもあるよ。ばらばらの変数にせず、1匹ぶんを1つにまとめると、関数に猫ごと渡せるんだ。',
      question: 'この見本を動かすと、何が出るかな？',
      choices: [
        {
          id: 'before',
          label: 'もち あまえんぼう',
          expect: { kind: 'line', at: 0, text: 'もち あまえんぼう' },
        },
        { id: 'after', label: 'もち ねむい', expect: { kind: 'line', at: 0, text: 'もち ねむい' } },
        { id: 'error', label: 'エラーで止まる', expect: { kind: 'error' } },
      ],
      explain:
        'オブジェクト（Python は辞書）は、名前つきの項目をまとめて持つ。`cat.mood`（Python は `cat["mood"]`）に入れ直すと、その項目だけが置きかわる。名前はそのまま。',
      task: 'introduce が、渡された猫の名前・性格・すきなもので紹介文を出すようにしよう。ページが2匹の猫で確かめるよ。',
      checks: ['もちの紹介が合う', 'たまの紹介が合う'],
      hints: {
        missing: [
          'ページが呼んだ introduce が見つからないよ。関数の名前を消したり変えたりしていないかな？',
        ],
        fixed: [
          'どの猫でも同じ文になっているよ。渡された cat から、名前や性格を読もう。',
          'JavaScript と TypeScript は cat.name、Python は cat["name"] のように項目を読めるよ。',
        ],
        missingKey: ['猫にない項目を読もうとしたよ。name・mood・toy のつづりを見比べよう。'],
        outside: ['ページが呼ぶ前に、もう何かが出ているよ。関数の外に残っている行はないかな？'],
        different: ['紹介文の形を、見本と1文字ずつ見比べよう。「は」「。」の位置もそろえてね。'],
      },
      calls: {
        js: '`{ name: "もち", mood: "あまえんぼう" }` がオブジェクト。`cat.name` で項目を読む。文字は `+` でつなげる。',
        ts: '`type Cat = { … }` は「猫にはこの項目がある」という注釈。型は外してから動かす。',
        python:
          '`{"name": "もち", "mood": "あまえんぼう"}` が辞書。`cat["name"]` で項目を読む。文字は `+` でつなげる。',
      },
      success:
        '1匹ぶんの項目をまとめておけば、関数は猫ごと受け取って、必要な項目だけ読める。猫が増えても書き方は同じ。',
      asks: [
        {
          id: 'fields',
          label: '項目の読み方を質問して',
          request:
            'オブジェクトから項目を読んだり入れ直したりするところを確かめたいです。答えは伏せたまま、質問を一つずつしてください。',
        },
      ],
    },
    en: {
      title: "Keep each cat's name and personality",
      summary:
        "A 5-minute lesson: keep each cat's name, mood and favourite toy together in an object, and write an introduction for any cat. Run it for real in JavaScript, TypeScript or Python.",
      goal: 'Keep named fields together and read the ones you need from the cat you are given',
      known: [
        'Variables, text and numbers',
        'Loops (for)',
        'Making and calling a function',
        'Arrays',
      ],
      unknown: ['Classes', 'Return values (return)', 'Saving data'],
      intro:
        'Besides a name, each cat has a mood and a favourite toy. Keep one cat in one bundle instead of loose variables, and you can hand a whole cat to a function.',
      question: 'What does this sample print?',
      choices: [
        {
          id: 'before',
          label: 'Mochi cuddly',
          expect: { kind: 'line', at: 0, text: 'Mochi cuddly' },
        },
        {
          id: 'after',
          label: 'Mochi sleepy',
          expect: { kind: 'line', at: 0, text: 'Mochi sleepy' },
        },
        { id: 'error', label: 'It stops with an error', expect: { kind: 'error' } },
      ],
      explain:
        'An object (a dictionary in Python) keeps named fields together. Setting `cat.mood` (`cat["mood"]` in Python) again replaces that field only. The name stays.',
      task: "Make introduce print an introduction from the given cat's name, mood and toy. The page checks it with two cats.",
      checks: ["Mochi's introduction matches", "Tama's introduction matches"],
      hints: {
        missing: ['The page could not find introduce. Was its name removed or changed?'],
        fixed: [
          'Every cat gets the same sentence. Read the name and mood from the cat you are given.',
          'JavaScript and TypeScript read a field as cat.name; Python as cat["name"].',
        ],
        missingKey: [
          'The code read a field the cat does not have. Compare the spelling of name, mood and toy.',
        ],
        outside: ['Something printed before the page called introduce. Is a line left outside it?'],
        different: [
          'Compare the sentence with the sample character by character, spaces included.',
        ],
      },
      calls: {
        js: '`{ name: "Mochi", mood: "cuddly" }` is an object. Read a field with `cat.name`, and join text with `+`.',
        ts: '`type Cat = { … }` says which fields a cat has. Types are removed before running.',
        python:
          '`{"name": "Mochi", "mood": "cuddly"}` is a dictionary. Read a field with `cat["name"]`, and join text with `+`.',
      },
      success:
        "With one cat's fields kept together, a function takes the whole cat and reads only what it needs. More cats, same code.",
      asks: [
        {
          id: 'fields',
          label: 'Quiz me on fields',
          request:
            'I want to check reading and replacing fields in an object. Keep the answer hidden and ask me one question at a time.',
        },
      ],
    },
  },
}
