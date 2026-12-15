import { describe, expect, it } from 'vite-plus/test'

import { codeLanguages, type CodeLanguage } from '../lesson/practice'
import type { Locale } from '../lesson/types'
import { realRun } from './engine.testkit'
import { workshops, type WorkshopGuide } from './guides'
import {
  errorOf,
  exerciseProgram,
  nextProbe,
  predictOutcome,
  strayCharacter,
  verdict,
  type Finished,
} from './model'
import type { WorkshopSlug } from './slugs'

// Every program below runs in the page's own QuickJS and CPython workers, not a stand-in.
async function exercise(guide: WorkshopGuide, language: CodeLanguage, draft: string) {
  const { lesson, locale } = guide
  const program = exerciseProgram(lesson, locale, language, draft)
  let run: Finished = { program, result: await realRun(language, program.source) }
  for (let next = nextProbe(lesson, locale, run); next; next = nextProbe(lesson, locale, run)) {
    const probed = await realRun(language, next.program.source)
    run = { ...run, probes: [...(run.probes ?? []), probed] }
  }
  return { result: run.result, ...verdict(lesson, locale, run) }
}

// What the sample really does, from how each language treats it, not from the lesson data.
const sampleAnswer: Readonly<Record<WorkshopSlug, (language: CodeLanguage) => string>> = {
  'data-types': (language) => (language === 'python' ? 'error' : 'joined'),
  loops: () => 'four',
  functions: () => 'start',
  arrays: () => 'second',
  objects: () => 'after',
  debugging: () => 'nothing',
}

const catName = { ja: 'もち', en: 'Mochi' } as const
const sentence = {
  ja: (read: (key: string) => string) =>
    `${read('name')} + "は" + ${read('mood')} + "。すきなものは" + ${read('toy')}`,
  en: (read: (key: string) => string) =>
    `${read('name')} + " is " + ${read('mood')} + " and loves " + ${read('toy')}`,
} as const

// A learner's finished answer, written from the starter the way the lesson asks.
function solve(guide: WorkshopGuide, language: CodeLanguage): string {
  const starter = guide.lesson.starter(language, guide.locale)
  const py = language === 'python'
  const lines = starter.split('\n')
  switch (guide.slug) {
    case 'data-types':
      return starter.replace('"3"', '3').replace(/"(true|True)"/, '$1')
    case 'loops':
      return py
        ? [lines[0], 'for i in range(times):', `    ${lines[1]}`, lines[2]].join('\n')
        : [lines[0], 'for (let i = 0; i < times; i++) {', `  ${lines[1]}`, '}', lines[2]].join('\n')
    case 'functions': {
      const body = lines.map(
        (line) => `${py ? '    ' : '  '}${line.replace(`"${catName[guide.locale]}`, 'name + "')}`,
      )
      return py
        ? ['def care(name):', ...body].join('\n')
        : [
            language === 'ts' ? 'function care(name: string): void {' : 'function care(name) {',
            ...body,
            '}',
          ].join('\n')
    }
    case 'arrays': {
      const feed = (lines[1] ?? '').trim().replace('cats[0]', 'cat')
      return py
        ? [lines[0], '    for cat in cats:', `        ${feed}`].join('\n')
        : [lines[0], '  for (const cat of cats) {', `    ${feed}`, '  }', '}'].join('\n')
    }
    case 'objects': {
      const read = (key: string) => (py ? `cat["${key}"]` : `cat.${key}`)
      return starter.replace(/"[^"]*"\)/, `${sentence[guide.locale](read)})`)
    }
    case 'debugging':
      return py
        ? starter.replace('range(1, len(cats))', 'range(len(cats))')
        : starter.replace('i = 1', 'i = 0')
  }
}

const cases = workshops.flatMap((guide) =>
  codeLanguages.map(
    (language) => [`${guide.slug} ${guide.locale} ${language}`, guide, language] as const,
  ),
)

describe.each(cases)('%s', (_name, guide, language) => {
  it('runs the sample for real, and exactly one choice describes what it printed', async () => {
    const result = await realRun(language, guide.lesson.sample(language, guide.locale))
    const outcome = predictOutcome(guide.text.choices, sampleAnswer[guide.slug](language), result)
    expect(outcome.kind).toBe('right')
    const matching = guide.text.choices.filter(
      (choice) => predictOutcome([choice], choice.id, result).kind === 'right',
    )
    expect(matching).toHaveLength(1)
  })

  it('starts short of the goal, with a hint from the lesson', async () => {
    const run = await exercise(guide, language, guide.lesson.starter(language, guide.locale))
    expect(run.all).toBe(false)
    expect(run.hint).toBeDefined()
    expect(guide.text.hints[run.hint ?? '']?.length).toBeGreaterThan(0)
  })

  it('passes every check once the learner writes the finished code', async () => {
    const run = await exercise(guide, language, solve(guide, language))
    expect(run.result.status).toBe('ok')
    expect(run.passed).toEqual(guide.text.checks.map(() => true))
    expect(run.probes.every((check) => check.state === 'pass')).toBe(true)
    expect(run.all).toBe(true)
    expect(run.hint).toBeUndefined()
  })

  it('never puts a new line of the finished code into a hint', () => {
    const known = new Set(
      [guide.lesson.starter(language, guide.locale), guide.lesson.sample(language, guide.locale)]
        .flatMap((code) => code.split('\n'))
        .map((line) => line.trim()),
    )
    const added = solve(guide, language)
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 3 && !known.has(line))
    expect(added.length).toBeGreaterThan(0)
    const hints = Object.values<readonly string[]>(guide.text.hints).flat()
    for (const line of added) for (const hint of hints) expect(hint).not.toContain(line)
  })
})

// The mistakes each lesson is built around, run for real, and the hint each one gets.
const mistakes: readonly {
  readonly slug: WorkshopSlug
  readonly locale: Locale
  readonly language: CodeLanguage
  readonly edit: (code: string) => string
  readonly hint: string
  readonly passed?: readonly boolean[]
}[] = [
  {
    slug: 'data-types',
    locale: 'ja',
    language: 'js',
    edit: (c) => c,
    hint: 'age',
    passed: [true, false, false, false],
  },
  {
    slug: 'data-types',
    locale: 'ja',
    language: 'python',
    edit: (c) => c.replace('"3"', '3'),
    hint: 'hungry',
  },
  {
    slug: 'data-types',
    locale: 'en',
    language: 'python',
    edit: (c) => c.replace('"3"', '3').replace('"True"', 'true'),
    hint: 'pyBool',
  },
  {
    slug: 'data-types',
    locale: 'en',
    language: 'js',
    edit: (c) => c.replace('"3"', '3').replace('"true"', 'True'),
    hint: 'jsBool',
  },
  {
    slug: 'loops',
    locale: 'ja',
    language: 'js',
    edit: (c) =>
      c.replace(
        'console.log("なでなで");',
        'for (let i = 0; i <= times; i++) {\n  console.log("なでなで");\n}',
      ),
    hint: 'tooMany',
    passed: [false, true, true],
  },
  {
    slug: 'loops',
    locale: 'ja',
    language: 'python',
    edit: (c) => c.replace('print("なでなで")', 'for i in range(times):\nprint("なでなで")'),
    hint: 'indent',
  },
  {
    slug: 'loops',
    locale: 'en',
    language: 'python',
    edit: (c) =>
      c.replace(
        'print("pet")\nprint("purr")',
        'for i in range(times):\n    print("pet")\n    print("purr")',
      ),
    hint: 'purr',
    passed: [true, false, true],
  },
  {
    slug: 'functions',
    locale: 'ja',
    language: 'js',
    edit: (c) => `function care(name) {\n${c}\n}`,
    hint: 'fixedName',
    passed: [true, false, true],
  },
  {
    slug: 'functions',
    locale: 'ja',
    language: 'js',
    edit: (c) => `function care(name) {\n${c.replaceAll('もち', 'name')}\n}`,
    hint: 'quotedName',
    passed: [false, false, true],
  },
  {
    slug: 'functions',
    locale: 'en',
    language: 'python',
    edit: (c) =>
      `def care(name):\n${c
        .split('\n')
        .map((line) => `    ${line.replace('"Mochi', '"{name}')}`)
        .join('\n')}`,
    hint: 'quotedName',
  },
  { slug: 'functions', locale: 'en', language: 'python', edit: (c) => c, hint: 'missing' },
  {
    slug: 'arrays',
    locale: 'ja',
    language: 'js',
    edit: (c) =>
      c.replace(
        'console.log(cats[0] + "にごはん");',
        'for (let i = 0; i <= cats.length; i++) {\n    console.log(cats[i] + "にごはん");\n  }',
      ),
    hint: 'pastEnd',
    passed: [false, false, false],
  },
  {
    slug: 'arrays',
    locale: 'en',
    language: 'python',
    edit: (c) =>
      c.replace(
        'print(cats[0] + ": food")',
        'for i in range(len(cats) + 1):\n        print(cats[i] + ": food")',
      ),
    hint: 'pastEnd',
  },
  { slug: 'arrays', locale: 'ja', language: 'python', edit: (c) => c, hint: 'onlyFirst' },
  {
    slug: 'arrays',
    locale: 'ja',
    language: 'js',
    edit: (c) =>
      c.replace(
        'console.log(cats[0] + "にごはん");',
        'console.log(cats[0] + "にごはん");\n  console.log(cats[1] + "にごはん");',
      ),
    hint: 'empty',
  },
  {
    slug: 'objects',
    locale: 'ja',
    language: 'ts',
    edit: (c) => c,
    hint: 'fixed',
    passed: [true, false],
  },
  {
    slug: 'objects',
    locale: 'en',
    language: 'python',
    edit: (c) => c.replace('"Mochi is cuddly and loves yarn"', 'cat["nmae"]'),
    hint: 'missingKey',
  },
  {
    slug: 'debugging',
    locale: 'ja',
    language: 'js',
    edit: (c) => c,
    hint: 'skipFirst',
    passed: [true, false, false, true],
  },
  {
    slug: 'debugging',
    locale: 'en',
    language: 'python',
    edit: (c) => c,
    hint: 'skipFirst',
    passed: [true, false, false, true],
  },
  {
    slug: 'debugging',
    locale: 'ja',
    language: 'ts',
    edit: (c) => c.replace('i = 1; i < cats.length', 'i = 0; i <= cats.length'),
    hint: 'pastEnd',
  },
  {
    slug: 'debugging',
    locale: 'en',
    language: 'python',
    edit: (c) => c.replace('range(1, len(cats))', 'range(len(cats) + 1)'),
    hint: 'pastEnd',
  },
  {
    slug: 'debugging',
    locale: 'ja',
    language: 'python',
    edit: (c) =>
      c
        .replace('range(1, len(cats))', 'range(len(cats))')
        .replace('if cats[i]["hungry"]:', 'if True:'),
    hint: 'notHungry',
  },
]

const find = (slug: WorkshopSlug, locale: Locale) => {
  const guide = workshops.find((g) => g.slug === slug && g.locale === locale)
  if (!guide) throw new Error(slug)
  return guide
}

const shortcuts: readonly {
  readonly name: string
  readonly slug: WorkshopSlug
  readonly locale: Locale
  readonly language: CodeLanguage
  readonly draft: string
  readonly hint: string
}[] = [
  {
    name: 'a fixed range with no times assignment',
    slug: 'loops',
    locale: 'en',
    language: 'python',
    draft: 'for i in range(3):\n    print("pet")\nprint("purr")',
    hint: 'assignment',
  },
  {
    name: 'three copied pet lines',
    slug: 'loops',
    locale: 'ja',
    language: 'js',
    draft:
      'let times = 3;\nconsole.log("なでなで");\nconsole.log("なでなで");\nconsole.log("なでなで");\nconsole.log("ごろごろ");',
    hint: 'fixed',
  },
  {
    name: 'a loop counting to a written 3',
    slug: 'loops',
    locale: 'en',
    language: 'python',
    draft: 'times = 3\nfor i in range(3):\n    print("pet")\nprint("purr")',
    hint: 'fixed',
  },
  {
    name: 'lines that only start with the pet word',
    slug: 'loops',
    locale: 'ja',
    language: 'js',
    draft:
      'let times = 3;\nfor (let i = 0; i < times; i++) {\n  console.log("なでなでしたい");\n}\nconsole.log("ごろごろ");',
    hint: 'extra',
  },
  {
    name: 'an extra line between the pets and the purr',
    slug: 'loops',
    locale: 'ja',
    language: 'ts',
    draft:
      'let times: number = 3;\nfor (let i = 0; i < times; i++) {\n  console.log("なでなで");\n}\nconsole.log("にゃー");\nconsole.log("ごろごろ");',
    hint: 'extra',
  },
  {
    name: 'type names written out by hand',
    slug: 'data-types',
    locale: 'ja',
    language: 'js',
    draft:
      'let catName = "もち";\nlet age = "3";\nlet hungry = "true";\nconsole.log("string number boolean");\nconsole.log("来年は", 4, "さい");',
    hint: 'typed',
  },
  {
    name: 'type names written out by hand',
    slug: 'data-types',
    locale: 'en',
    language: 'python',
    draft:
      'cat_name = "Mochi"\nage = "3"\nhungry = "True"\nprint("str int bool")\nprint("Next year:", 4)',
    hint: 'typed',
  },
]

describe('shortcuts that print the right lines without the lesson’s idea', () => {
  it.each(['', 'let times = 3;', 'let times = ;', 'console.log("なでなで"); missing()'])(
    'does not credit a silent or unfinished loop for avoiding extra lines (%s)',
    async (draft) => {
      const guide = workshops.find((g) => g.slug === 'loops' && g.locale === 'ja')
      if (!guide) throw new Error('loops')
      const run = await exercise(guide, 'js', draft)
      expect(run.passed).toEqual([false, false, false])
      expect(run.all).toBe(false)
    },
  )

  it.each(shortcuts)(
    '$slug $locale $language: $name → $hint',
    async ({ slug, locale, language, draft, hint }) => {
      const run = await exercise(find(slug, locale), language, draft)
      expect(run.all).toBe(false)
      expect(run.hint).toBe(hint)
    },
  )
})

const alternatives: readonly {
  readonly name: string
  readonly slug: WorkshopSlug
  readonly locale: Locale
  readonly language: CodeLanguage
  readonly draft: string
}[] = [
  {
    name: 'a note about the original count before the declaration',
    slug: 'loops',
    locale: 'en',
    language: 'python',
    draft: '# times = 3\ntimes = 3\nfor i in range(times):\n    print("pet")\nprint("purr")',
  },
  {
    name: 'the declaration follows a string containing the same text',
    slug: 'loops',
    locale: 'en',
    language: 'js',
    draft:
      'const note = "times = 3";\nconst times = 3;\nfor (let i = 0; i < times; i++) console.log("pet");\nconsole.log("purr");',
  },
  {
    name: 'the cat is full',
    slug: 'data-types',
    locale: 'en',
    language: 'js',
    draft:
      'const catName = "Mochi";\nconst age = 3;\nconst hungry = false;\nconsole.log(typeof catName, typeof age, typeof hungry);\nconsole.log("Next year:", age + 1);',
  },
  {
    name: 'false is also a bool',
    slug: 'data-types',
    locale: 'ja',
    language: 'python',
    draft:
      'cat_name = "もち"\nage = 3\nhungry = False\nprint(type(cat_name).__name__, type(age).__name__, type(hungry).__name__)\nprint("来年は", age + 1, "さい")',
  },
  {
    name: 'counting from 1 and printing the round, like the sample',
    slug: 'loops',
    locale: 'ja',
    language: 'js',
    draft:
      'let times = 3;\nfor (let i = 1; i <= times; i++) {\n  console.log("なでなで " + i);\n}\nconsole.log("ごろごろ");',
  },
  {
    name: 'printing the round, like the sample',
    slug: 'loops',
    locale: 'en',
    language: 'python',
    draft: 'times = 3\nfor i in range(1, times + 1):\n    print("pet", i)\nprint("purr")',
  },
  {
    name: 'a while loop',
    slug: 'loops',
    locale: 'en',
    language: 'ts',
    draft:
      'let times: number = 3;\nlet left: number = times;\nwhile (left > 0) {\n  console.log("pet");\n  left--;\n}\nconsole.log("purr");',
  },
  {
    name: 'converting the quoted values',
    slug: 'data-types',
    locale: 'ja',
    language: 'python',
    draft:
      'cat_name = "もち"\nage = int("3")\nhungry = "True" == "True"\nprint(type(cat_name).__name__, type(age).__name__, type(hungry).__name__)\nprint("来年は", age + 1, "さい")',
  },
]

describe('other honest answers', () => {
  it.each(alternatives)(
    '$slug $locale $language: $name',
    async ({ slug, locale, language, draft }) => {
      const run = await exercise(find(slug, locale), language, draft)
      expect(run.hint).toBeUndefined()
      expect(run.all).toBe(true)
    },
  )
})

describe('a symbol the language cannot read', () => {
  it.each([
    ['js', 'let catName = "もち";\nlet age = 3；\nlet hungry = true;', 2, '；', ';'],
    ['python', 'cat_name = "もち"\nage = ３\nhungry = True', 2, '３', '3'],
    ['ts', 'let catName: string = “もち”;\nlet age: number = 3;', 1, '“', '"'],
  ] as const)(
    '%s: the error line and its symbol lead, not a guess from the missing output',
    async (language, draft, line, found, plain) => {
      const guide = find('data-types', 'ja')
      const run = await exercise(guide, language, draft)
      expect(run.result.status).toBe('error')
      expect(run.hint).toBeUndefined()
      expect(errorOf(run.result)?.line).toBe(line)
      expect(strayCharacter(draft, line, language)).toEqual({ found, plain })
    },
  )

  it('leaves Japanese inside quotes alone', () => {
    expect(strayCharacter('console.log("ごはん（大盛り）；");', 1, 'js')).toBeUndefined()
  })

  it('identifies punctuation outside a valid identifier and an escaped quote', () => {
    expect(strayCharacter('let ｎ = "a\\"；b"；', 1, 'js')).toEqual({ found: '；', plain: ';' })
    expect(strayCharacter('let ｎ = "a\\"；b"; // ここ？', 1, 'js')).toBeUndefined()
  })
})

describe('specific hints for the mistakes each lesson expects', () => {
  it('distinguishes printing an extra message from going beyond the last cat', async () => {
    const answer = await exercise(
      find('arrays', 'en'),
      'js',
      'function feedAll(cats) {\n  for (const cat of cats) console.log(cat + ": food");\n  console.log("Finished");\n}',
    )
    expect(answer.hint).toBe('different')
    expect(answer.all).toBe(false)
  })
  it.each(mistakes)(
    '$slug $locale $language → $hint',
    async ({ slug, locale, language, edit, hint, passed }) => {
      const guide = workshops.find((g) => g.slug === slug && g.locale === locale)
      if (!guide) throw new Error(slug)
      const draft = edit(guide.lesson.starter(language, locale))
      expect(draft === guide.lesson.starter(language, locale) || hint !== '').toBe(true)
      const run = await exercise(guide, language, draft)
      expect(run.hint).toBe(hint)
      expect(run.all).toBe(false)
      if (passed) expect(run.passed).toEqual(passed)
    },
  )
})
