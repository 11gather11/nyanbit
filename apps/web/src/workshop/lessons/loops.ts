import { printed } from '../../lesson/playground'
import type { CodeLanguage } from '../../lesson/practice'
import type { Locale } from '../../lesson/types'
import type { RunResult } from '../../runtime/runner'
import { errorOf, lines, quote, say, type WorkshopLesson } from '../model'
import { codeOnly } from '../source'

const words = {
  ja: { pet: 'なでなで', purr: 'ごろごろ', probe: (n: number) => `times を ${n} にしても合う` },
  en: { pet: 'pet', purr: 'purr', probe: (n: number) => `Still right with times = ${n}` },
} as const

const times = 3
const otherTimes = [0, 5] as const

function tally(result: RunResult, locale: Locale) {
  const { pet, purr } = words[locale]
  const out = lines(printed(result.output))
  const isPet = (line: string) => line === pet || new RegExp(`^${pet} ?\\d+$`).test(line)
  const pets = out.filter(isPet).length
  const purrs = out.filter((line) => line === purr).length
  const others = out.length - pets - purrs
  return {
    pets,
    purrEnds: purrs === 1 && out.at(-1) === purr,
    others,
    onlyExpected: result.status === 'ok' && out.length > 0 && others === 0,
  }
}

function timesValue(draft: string, language: CodeLanguage) {
  const assignment =
    /(?:^|[;{}])[ \t]*(?:(?:let|const|var)\s+)?times(?:\s*:\s*(?:number|int))?\s*=\s*(\d+)(?=[ \t]*(?:;|$))/m
  const match = assignment.exec(codeOnly(draft, language))
  if (!match || !match[1]) return undefined
  const end = match.index + match[0].length
  return { start: end - match[1].length, end }
}

function sample(language: CodeLanguage, locale: Locale): string {
  const { pet, purr } = words[locale]
  if (language === 'python')
    return ['for i in range(1, 4):', `    print(${quote(pet)}, i)`, `print(${quote(purr)})`].join(
      '\n',
    )
  return [
    `for (let i${language === 'ts' ? ': number' : ''} = 1; i <= 3; i++) {`,
    `  console.log(${quote(`${pet} `)} + i);`,
    '}',
    `console.log(${quote(purr)});`,
  ].join('\n')
}

function starter(language: CodeLanguage, locale: Locale): string {
  const { pet, purr } = words[locale]
  const declare = {
    js: `let times = ${times};`,
    ts: `let times: number = ${times};`,
    python: `times = ${times}`,
  }[language]
  return [declare, say(language, quote(pet)), say(language, quote(purr))].join('\n')
}

type Hint =
  | 'none'
  | 'once'
  | 'tooFew'
  | 'tooMany'
  | 'purr'
  | 'extra'
  | 'fixed'
  | 'assignment'
  | 'forever'
  | 'indent'

export const loops: WorkshopLesson<Hint> = {
  slug: 'loops',
  sample,
  starter,
  harness: () => '',
  predict: 'optional',
  judge(result, { locale }) {
    const { pets, purrEnds, others, onlyExpected } = tally(result, locale)
    const passed = [pets === times, purrEnds, onlyExpected]
    if (result.status === 'timeout') return { passed, hint: 'forever' }
    if (errorOf(result)?.kind === 'indent') return { passed, hint: 'indent' }
    const hint: Hint | undefined =
      others > 0
        ? 'extra'
        : pets === 0
          ? 'none'
          : pets === 1
            ? 'once'
            : pets < times
              ? 'tooFew'
              : pets > times
                ? 'tooMany'
                : purrEnds
                  ? undefined
                  : 'purr'
    return { passed, hint }
  },
  probes: (locale) =>
    otherTimes.map((n) => ({
      label: words[locale].probe(n),
      source(draft, language) {
        const at = timesValue(draft, language)
        return at ? draft.slice(0, at.start) + n + draft.slice(at.end) : draft
      },
      judge(result, language, draft) {
        if (!timesValue(draft, language)) return { passed: false, hint: 'assignment' }
        if (result.status === 'timeout') return { passed: false, hint: 'forever' }
        const { pets, purrEnds, others, onlyExpected } = tally(result, locale)
        if (pets === n && purrEnds && onlyExpected) return { passed: true, hint: undefined }
        return { passed: false, hint: others > 0 ? 'extra' : pets !== n ? 'fixed' : 'purr' }
      },
    })),
  text: {
    ja: {
      title: '猫を3回なでる',
      summary:
        '同じ行を何回も書かずに、くり返し（for）で猫を3回なでる5分のレッスン。本物のコードを JavaScript・TypeScript・Python で動かして確かめる。',
      goal: 'くり返す行と、くり返しのあとに1回だけ動く行を見分けて書ける',
      known: [
        '回数を決めてまとめてたのむことを「くり返し」ということ',
        'くり返しの中の行は1周ごとに、あとの行は1回だけ動くこと',
        '変数に値を入れること',
      ],
      unknown: ['関数を自分で作ること', '配列', 'オブジェクト'],
      intro: '「3回なでて、そのあと1回ごろごろ」を、本物のコードで書こう。',
      question: 'この見本を動かすと、出力は全部で何行になるかな？',
      choices: [
        { id: 'two', label: '2行', expect: { kind: 'lines', count: 2 } },
        { id: 'four', label: '4行', expect: { kind: 'lines', count: 4 } },
        { id: 'six', label: '6行', expect: { kind: 'lines', count: 6 } },
      ],
      explain:
        '`{ }` の中（Python は for の下で字下げした行）が、i が 1・2・3 のあいだ3回くり返される。ごろごろは、くり返しが終わってから1回だけ。だから4行になる。',
      task: 'くり返し（for）を使って、猫を times 回（3回）なでてから、ごろごろを1回だけ出そう。ページは times を 0 や 5 に変えても確かめるよ。',
      checks: ['なでなでが3回出る', 'ごろごろは最後に1回だけ', 'ほかの行は出さない'],
      hints: {
        none: [
          'なでなでが1回も出ていないよ。なでる行が消えたり、くり返しの外に出たりしていないかな？',
        ],
        once: [
          'なでなでが1回だけだよ。上の見本のように、くり返したい行を for の中に入れよう。',
          'for の行で「何回くり返すか」を決めて、なでる行をその中（Python は字下げした行）に置こう。',
        ],
        tooFew: [
          '回数が足りないよ。i がいくつから始まって、いくつで止まるか数えてみよう。',
          '< と <= では、止まる位置が1つちがうよ。',
        ],
        tooMany: [
          '回数が多すぎるよ。i がいくつから始まって、いくつで止まるか数えてみよう。',
          '< と <= では、止まる位置が1つちがうよ。',
        ],
        purr: [
          'なでる回数はぴったり。ごろごろが何回も出ているか、最後に出ていないよ。',
          'くり返しの中に入れた行は毎回動く。ごろごろはくり返しの外、いちばん下に置こう。',
        ],
        extra: ['なでなで・ごろごろのほかに、ちがう行が出ているよ。出す言葉を見本とそろえよう。'],
        assignment: [
          '最初に times に 3 を入れる行が見つからなかったよ。はじめのコードの1行目を残して、その下で times を使おう。',
        ],
        fixed: [
          'times の数を変えたら、なでる回数が合わなくなったよ。',
          '何回なでるかを数字で書かず、times で決めよう。times が 0 なら1回もなでない。',
        ],
        forever: [
          'くり返しが終わらなかったよ。i が毎回増えているか、止まる条件があるか見てみよう。',
        ],
        indent: [
          'Python は字下げでくり返す範囲を決めるよ。くり返したい行は for の行より右に、スペース4つで下げよう。',
        ],
      },
      calls: {
        js: '`for (let i = 1; i <= 3; i++)` は「i を 1 から始めて、3 以下のあいだ、1つずつ増やしてくり返す」。',
        ts: '書き方は JavaScript と同じ。`let i: number` の型は外してから動かす。',
        python:
          '`for i in range(1, 4):` は「i を 1・2・3 にしてくり返す」。4 は入らない。くり返す行はスペース4つで字下げする。',
      },
      success:
        'くり返しの中の行は毎回動き、外の行は1回だけ動く。回数を変えたいときは、times の数だけ変えればいい。',
      asks: [
        {
          id: 'count',
          label: '回数の数え方を質問して',
          request:
            'くり返しが何回動くかを、自分で数えられるようになりたいです。答えは伏せたまま、確かめる質問を一つずつしてください。',
        },
      ],
    },
    en: {
      title: 'Pet the cat three times',
      summary:
        'A 5-minute lesson: pet the cat three times with a loop (for) instead of writing the same line again. Run real code in JavaScript, TypeScript or Python.',
      goal: 'Tell which lines repeat and which run once after the loop, and write them',
      known: [
        'Asking for the same action a set number of times is called a loop',
        'A line inside a loop runs every round; a line after it runs once',
        'Putting a value into a variable',
      ],
      unknown: ['Writing your own functions', 'Arrays', 'Objects'],
      intro: 'Write “pet three times, then purr once” as real code.',
      question: 'How many lines does this sample print in all?',
      choices: [
        { id: 'two', label: '2 lines', expect: { kind: 'lines', count: 2 } },
        { id: 'four', label: '4 lines', expect: { kind: 'lines', count: 4 } },
        { id: 'six', label: '6 lines', expect: { kind: 'lines', count: 6 } },
      ],
      explain:
        'The lines inside `{ }` (in Python, the lines indented under for) repeat three times, while i is 1, 2 and 3. The purr runs once, after the loop ends. That makes 4 lines.',
      task: 'Let times decide how many times to pet the cat. Use a loop, then print one purr. Start with 3. We’ll also test 0 and 5.',
      checks: [
        'pet comes out 3 times',
        'purr comes out once, at the end',
        'Nothing else is printed',
      ],
      hints: {
        none: ['No pets at all. Did the pet line disappear, or end up outside the loop?'],
        once: [
          'Only one pet. Like the sample above, put the line to repeat inside a for.',
          'The for line says how many times to repeat; put the pet line inside it (indented in Python).',
        ],
        tooFew: [
          'Not enough pets. Count where i starts and where it stops.',
          '< and <= stop one step apart.',
        ],
        tooMany: [
          'Too many pets. Count where i starts and where it stops.',
          '< and <= stop one step apart.',
        ],
        purr: [
          'The pets are right. The purr comes out more than once, or not last.',
          'Lines inside the loop run every time. Put the purr outside the loop, at the bottom.',
        ],
        extra: ['Something besides pet and purr came out. Print the same words as the sample.'],
        assignment: [
          'Keep the first line of the starter, which sets times to 3. Then use times in the loop below it.',
        ],
        fixed: [
          'Once times changed, the number of pets no longer matched.',
          'Do not write the number of pets as a number; let times decide it. With times at 0, there are no pets.',
        ],
        forever: [
          'The loop never ended. Check that i grows each time and that there is a point where it stops.',
        ],
        indent: [
          'Python uses indentation to know what repeats. Indent the lines to repeat by four spaces under the for line.',
        ],
      },
      calls: {
        js: '`for (let i = 1; i <= 3; i++)` means: start i at 1, repeat while it is 3 or less, adding 1 each time.',
        ts: 'Written as in JavaScript. The `: number` type is removed before running.',
        python:
          '`for i in range(1, 4):` repeats with i as 1, 2 and 3; 4 is not included. Indent the repeated lines by four spaces.',
      },
      success:
        'Lines inside the loop run every time; lines outside run once. To change how many pets, change only times.',
      asks: [
        {
          id: 'count',
          label: 'Quiz me on counting',
          request:
            'I want to be able to count how many times a loop runs. Keep the answer hidden and ask me one question at a time.',
        },
      ],
    },
  },
}
