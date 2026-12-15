import { ui } from '../i18n'
import { codeLanguages, syntaxes } from '../lesson/practice'
import { workshopPath, type WorkshopGuide } from './guides'
import { errorOf, explanations, type ExerciseView, type WorkshopState } from './model'
import { runnerText, workshopUi } from './ui'

// The page without its interaction, and the Markdown: one source for both.
export type Block =
  | { readonly kind: 'p'; readonly text: string }
  | { readonly kind: 'list'; readonly ordered: boolean; readonly items: readonly string[] }
  | { readonly kind: 'code'; readonly label: string; readonly fence: string; readonly code: string }

export type Section = { readonly title: string; readonly blocks: readonly Block[] }

/**
 * The lesson as text. Without answers it never says which prediction is right, how the sample
 * turned out, or what the hints and the finished lesson say.
 */
export function workshopSections(guide: WorkshopGuide, answers = true): readonly Section[] {
  const { lesson, locale, text } = guide
  const md = ui[locale].md
  const w = workshopUi[locale]
  const runner = runnerText[locale]
  const perLanguage = (
    label: (language: string) => string,
    code: (l: (typeof codeLanguages)[number]) => string,
  ) =>
    codeLanguages.map((language): Block => ({
      kind: 'code',
      label: label(syntaxes[language].label),
      fence: syntaxes[language].mdFence,
      code: code(language),
    }))
  const optional = lesson.predict === 'optional'
  const predict: Section = {
    title: optional ? w.exampleTitle : w.predictTitle,
    blocks: [
      { kind: 'p', text: text.question },
      ...perLanguage(w.sampleLabel, (language) => lesson.sample(language, locale)),
      { kind: 'p', text: `${w.md.choices}:` },
      { kind: 'list', ordered: false, items: text.choices.map((choice) => choice.label) },
      ...(answers ? explainBlocks(w.md.explain, explanations(text)) : []),
    ],
  }
  const probes = (lesson.probes?.(locale) ?? []).map((probe) => probe.label)
  const exercise: Section = {
    title: optional ? w.taskTitle : w.exerciseTitle,
    blocks: [
      { kind: 'p', text: text.task },
      { kind: 'p', text: `${w.md.checks}:` },
      { kind: 'list', ordered: false, items: [...text.checks, ...probes] },
      ...codeLanguages.flatMap((language): Block[] => {
        const label = syntaxes[language].label
        const harness = lesson.harness(language, locale)
        return [
          {
            kind: 'code',
            label: `${w.md.starter} (${label})`,
            fence: syntaxes[language].mdFence,
            code: lesson.starter(language, locale),
          },
          ...(harness
            ? [
                {
                  kind: 'code',
                  label: `${w.md.harness} (${label})`,
                  fence: syntaxes[language].mdFence,
                  code: harness,
                } as const,
              ]
            : []),
          { kind: 'p', text: text.calls[language] },
        ]
      }),
    ],
  }
  return [
    { title: md.goal, blocks: [{ kind: 'p', text: text.goal }] },
    { title: md.known, blocks: [{ kind: 'list', ordered: false, items: text.known }] },
    { title: md.unknown, blocks: [{ kind: 'list', ordered: false, items: text.unknown }] },
    {
      title: md.steps,
      blocks: [
        { kind: 'p', text: text.intro },
        ...(optional ? [] : [{ kind: 'list', ordered: true, items: w.steps } as const]),
      ],
    },
    ...(optional ? [exercise, predict] : [predict, exercise]),
    {
      title: runner.limits.title,
      blocks: [{ kind: 'list', ordered: false, items: runner.limits.items }],
    },
    ...(answers
      ? [
          { title: w.md.success, blocks: [{ kind: 'p', text: text.success } as const] },
          {
            title: md.hint,
            blocks: [
              {
                kind: 'list',
                ordered: false,
                items: Object.values<readonly string[]>(text.hints).flatMap((ladder) =>
                  ladder.slice(0, 1),
                ),
              } as const,
            ],
          },
        ]
      : []),
    {
      title: md.asks,
      blocks: [
        {
          kind: 'list',
          ordered: false,
          items: text.asks.map((ask) => `${ask.label}: ${ask.request}`),
        },
      ],
    },
  ]
}

function explainBlocks(title: string, texts: readonly string[]): readonly Block[] {
  const [only] = texts
  return texts.length === 1 && only !== undefined
    ? [{ kind: 'p', text: `${title}: ${only}` }]
    : [
        { kind: 'p', text: `${title}:` },
        { kind: 'list', ordered: false, items: texts },
      ]
}

function fence(code: string, info: string): string {
  const longest = Math.max(0, ...(code.match(/`+/g) ?? []).map((run) => run.length))
  const ticks = '`'.repeat(Math.max(3, longest + 1))
  return `${ticks}${info}\n${code}\n${ticks}`
}

export function workshopMarkdown(guide: WorkshopGuide, answers = true): string {
  const head = [`# ${guide.title}`, '', `Nyanbit · ${workshopPath(guide)}`, '', guide.summary, '']
  const body = workshopSections(guide, answers).flatMap((section) => [
    `## ${section.title}`,
    '',
    ...section.blocks.flatMap((block) => {
      switch (block.kind) {
        case 'p':
          return [block.text, '']
        case 'list':
          return [
            ...block.items.map((item, i) => (block.ordered ? `${i + 1}. ${item}` : `- ${item}`)),
            '',
          ]
        case 'code':
          return [`### ${block.label}`, '', fence(block.code, block.fence), '']
      }
    }),
  ])
  return [...head, ...body].join('\n')
}

/** What the AI hears about the exercise: check counts and error kinds, never code, output or messages. */
export function observedText(
  guide: WorkshopGuide,
  state: WorkshopState,
  view: ExerciseView,
): string {
  const r = runnerText[guide.locale]
  const w = workshopUi[guide.locale]
  const { last } = state
  if (!last || !view.judged) return r.observed.notRun
  const error = errorOf(last.result)
  const said = error
    ? w.observed.error(r.errorKinds[error.kind], error.line)
    : last.result.status === 'ok'
      ? w.observed.checks(
          view.checks.filter((check) => check.state === 'pass').length,
          view.checks.length,
        )
      : r.observed[
          last.result.status === 'superseded' || last.result.status === 'error'
            ? 'stopped'
            : last.result.status
        ]
  return view.stale ? `${said} ${r.observed.stale}` : said
}
