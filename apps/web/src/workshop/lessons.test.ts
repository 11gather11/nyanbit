import { describe, expect, it } from 'vite-plus/test'

import { codeLanguages, type CodeLanguage } from '../lesson/practice'
import type { Locale } from '../lesson/types'
import { realRun } from './engine.testkit'
import { workshops, type WorkshopGuide } from './guides'
import { exerciseProgram, learnerLines, predictOutcome } from './model'
import type { WorkshopSlug } from './slugs'

// Every program below runs in the page's own QuickJS and CPython workers, not a stand-in.
async function exercise(guide: WorkshopGuide, language: CodeLanguage, draft: string) {
  const program = exerciseProgram(guide.lesson, guide.locale, language, draft)
  const result = await realRun(language, program.source)
  const judged = guide.lesson.judge(result, {
    language,
    locale: guide.locale,
    learnerLines: learnerLines(draft),
  })
  return { result, ...judged, all: result.status === 'ok' && judged.passed.every(Boolean) }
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
    passed: [false, true],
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
    passed: [true, false],
  },
  {
    slug: 'functions',
    locale: 'ja',
    language: 'js',
    edit: (c) => `function care(name) {\n${c}\n}`,
    hint: 'fixedName',
    passed: [true, false, true],
  },
  { slug: 'functions', locale: 'en', language: 'python', edit: (c) => c, hint: 'missing' },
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

describe('specific hints for the mistakes each lesson expects', () => {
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
