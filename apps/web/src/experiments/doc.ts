import { ui } from '../i18n'
import { lessonPath } from '../lesson/catalog'
import { codeLanguages, syntaxes } from '../lesson/practice'
import type { Locale } from '../lesson/types'
import type { ExperimentGuide } from './catalog'
import {
  branchLine,
  branchOf,
  conditionCode,
  conditionPrograms,
  functionName,
  type ConditionsGuide,
} from './conditions'
import {
  counterexampleCode,
  fits,
  nameLength,
  operators,
  shouldFit,
  suggested,
  type CounterexampleGuide,
} from './counterexample'
import { ioGoal, ioInputs, ioOutputOf, type InputOutputGuide } from './inputOutput'
import { byHandGoal, countChoices, petPlan, type LoopCountGuide } from './loopCount'
import { noticesIn, notifyCode, notifyPlan, photoChoices, type LoopNotifyGuide } from './loopNotify'
import { purrGuesses, scopeCode, scopePlan, scopeTimes, type LoopScopeGuide } from './loopScope'
import {
  repeatTrace,
  scopes,
  timesRun,
  traceGroups,
  type RepeatCode,
  type TraceEvent,
} from './repeat'
import { saveToys, type SaveGuide } from './save'
import { jarSize, type StateGuide } from './stateLab'
import type { Block, Section } from './types'

const words: Readonly<
  Record<
    Locale,
    {
      readonly setup: string
      readonly outcomes: string
      readonly start: string
      readonly arrow: (a: string, b: string) => string
    }
  >
> = {
  ja: {
    setup: 'しかけ',
    outcomes: '試した結果',
    start: 'はじめのつなぎ方',
    arrow: (a, b) => `${a} → ${b}`,
  },
  en: {
    setup: 'The setup',
    outcomes: 'What happens',
    start: 'Wired at the start',
    arrow: (a, b) => `${a} → ${b}`,
  },
}

const p = (text: string): Block => ({ kind: 'p', text })
const ul = (items: readonly string[]): Block => ({ kind: 'list', ordered: false, items })
const ol = (items: readonly string[]): Block => ({ kind: 'list', ordered: true, items })

// The experiment's own part of the text. Without answers it never says how a try turns out.
export function experimentSections(guide: ExperimentGuide, answers: boolean): readonly Section[] {
  switch (guide.slug) {
    case 'input-output':
      return inputOutputSections(guide, answers)
    case 'state':
      return stateSections(guide, answers)
    case 'save':
      return saveSections(guide, answers)
    case 'conditions':
      return conditionsSections(guide, answers)
    case 'loop-count':
      return loopCountSections(guide, answers)
    case 'loop-scope':
      return loopScopeSections(guide, answers)
    case 'loop-notify':
      return loopNotifySections(guide, answers)
    case 'counterexample':
      return counterexampleSections(guide, answers)
  }
}

function inputOutputSections(guide: InputOutputGuide, answers: boolean): readonly Section[] {
  const w = words[guide.locale]
  const actionList = Object.values(guide.actions).join(' / ')
  return [
    {
      title: w.setup,
      blocks: [
        p(guide.intro),
        p(`${guide.order.title}:`),
        ul(ioInputs.map((input) => guide.order.lines[input])),
        p(`${guide.chainLabel.action}: ${actionList}`),
        p(`${w.start}:`),
        ul([
          `${guide.inputs.bell.label} → ${guide.actions.light}`,
          `${guide.inputs.lever.label} → ${guide.actions.jump}`,
        ]),
        p(guide.stages.ready.say),
      ],
    },
    ...(answers
      ? [
          {
            title: w.outcomes,
            blocks: [
              ul(
                ioInputs.map((input) => {
                  const action = ioGoal[input]
                  return guide.pressed({
                    input: guide.inputs[input].label,
                    action: guide.actions[action],
                    shows: guide.outputs[ioOutputOf[action]].shows,
                  })
                }),
              ),
              p(`**${guide.stages.done.title}** ${guide.stages.done.say}`),
            ],
          },
        ]
      : []),
  ]
}

function stateSections(guide: StateGuide, answers: boolean): readonly Section[] {
  const w = words[guide.locale]
  const { lamp, jar } = guide
  const jarPresses = Array.from({ length: jarSize + 1 }, (_, i) => jarSize - i)
  return [
    {
      title: w.setup,
      blocks: [
        p(guide.intro),
        ul([
          `${lamp.title}: ${lamp.button} (${guide.nowLabel}: ${lamp.now(false)})`,
          `${jar.title}: ${jar.button} (${guide.nowLabel}: ${jar.now(jarSize)})`,
        ]),
        p(guide.stages.ready.say),
      ],
    },
    ...(answers
      ? [
          {
            title: w.outcomes,
            blocks: [
              p(`${lamp.title}:`),
              ol([
                guide.pressed(lamp.now(false), lamp.results.on, lamp.results.on),
                guide.pressed(lamp.now(true), lamp.results.off, lamp.results.off),
              ]),
              p(`${jar.title}:`),
              ol(
                jarPresses.map((left) => {
                  const result = left > 0 ? jar.results.snack : jar.results.empty
                  return guide.pressed(jar.now(left), result, result)
                }),
              ),
              p(`**${guide.stages.done.title}** ${guide.stages.done.say}`),
            ],
          },
        ]
      : []),
  ]
}

function saveSections(guide: SaveGuide, answers: boolean): readonly Section[] {
  const w = words[guide.locale]
  const toy = (id: (typeof saveToys)[number]) => guide.toys[id]
  return [
    {
      title: w.setup,
      blocks: [
        p(guide.simulation),
        p(guide.intro),
        ul([
          `${guide.favorite}: ${toy('ball')}`,
          `${guide.storage.title}: ${guide.storage.holds(toy('ball'))}`,
          `${guide.pickLegend}: ${saveToys.map(toy).join(' / ')}`,
          guide.saveButton,
          guide.reopenButton,
        ]),
        p(guide.stages.ready.say),
      ],
    },
    ...(answers
      ? [
          {
            title: w.outcomes,
            blocks: [
              ol([
                `${guide.pickLegend}: ${toy('yarn')} → ${guide.reopenButton} → ${guide.reopened(toy('ball'), toy('ball'))}`,
                `${guide.pickLegend}: ${toy('yarn')} → ${guide.saveButton} → ${guide.reopenButton} → ${guide.reopened(toy('yarn'), toy('yarn'))}`,
              ]),
              p(`**${guide.stages.done.title}** ${guide.stages.done.say}`),
            ],
          },
        ]
      : []),
  ]
}

function conditionsSections(guide: ConditionsGuide, answers: boolean): readonly Section[] {
  const w = words[guide.locale]
  return [
    {
      title: w.setup,
      blocks: [p(guide.intro), p(guide.stages.ready.say)],
    },
    ...conditionPrograms.map((program) => {
      const text = guide.programs[program]
      return {
        title: text.tab,
        blocks: [
          ...codeLanguages.map((language): Block => ({
            kind: 'code',
            label: guide.codeTitle(syntaxes[language].label),
            fence: syntaxes[language].mdFence,
            lines: conditionCode(language, program, true),
          })),
          ...(answers
            ? [
                ul(
                  [true, false].map((value) => {
                    const branch = branchOf(value)
                    return w.arrow(
                      `${guide.caseLegend(text.test)}: ${value ? text.values.true : text.values.false}`,
                      guide.ranResult(
                        branchLine[branch],
                        `\`${functionName(program, branch)}()\` ${text.does[branch]}`,
                      ),
                    )
                  }),
                ),
              ]
            : []),
        ],
      }
    }),
    ...(answers
      ? [
          {
            title: w.outcomes,
            blocks: [p(`**${guide.stages.done.title}** ${guide.stages.done.say}`)],
          },
        ]
      : []),
  ]
}

function traceItems<A extends string>(
  trace: readonly TraceEvent<A>[],
  names: Readonly<Record<A, string>>,
  round: (round: number) => string,
  afterRound: string,
): readonly string[] {
  return traceGroups(trace).map(
    (group) =>
      `${group.round ? round(group.round) : afterRound}: ${group.events.map((e) => names[e.action]).join(' → ')}`,
  )
}

function repeatBlocks<A extends string>(
  code: (language: (typeof codeLanguages)[number]) => RepeatCode<A>,
  title: (language: string) => string,
  lineLabel: (line: number, inLoop: boolean) => string,
): readonly Block[] {
  return codeLanguages.flatMap((language): Block[] => {
    const listing = code(language)
    const enclosed = Array.from(
      { length: listing.lastLoopLine - listing.firstLoopLine + 1 },
      (_, i) => listing.firstLoopLine + i,
    )
    return [
      {
        kind: 'code',
        label: title(syntaxes[language].label),
        fence: syntaxes[language].mdFence,
        lines: listing.lines,
      },
      p(enclosed.map((line) => lineLabel(line, true)).join(' / ')),
    ]
  })
}

function loopCountSections(guide: LoopCountGuide, answers: boolean): readonly Section[] {
  const w = words[guide.locale]
  const { stages } = guide
  return [
    {
      title: w.setup,
      blocks: [
        p(guide.intro),
        ol([
          `${guide.petButton} (${guide.tally(byHandGoal, byHandGoal)})`,
          `${guide.imagineButton} ${stages.imagine.say}`,
          `${guide.toAskButton}: ${guide.countLegend} ${countChoices.map(guide.countOption).join(' / ')}`,
        ]),
      ],
    },
    ...(answers
      ? [
          {
            title: w.outcomes,
            blocks: [
              ul(
                countChoices.map((count) => {
                  const trace = repeatTrace(petPlan(count))
                  return w.arrow(
                    guide.runButton(count),
                    guide.result(timesRun(trace, 'pet'), timesRun(trace, 'purr')),
                  )
                }),
              ),
              p(`**${stages.done.title}** ${stages.done.say}`),
            ],
          },
        ]
      : []),
  ]
}

function loopScopeSections(guide: LoopScopeGuide, answers: boolean): readonly Section[] {
  const w = words[guide.locale]
  return [
    {
      title: w.setup,
      blocks: [
        p(guide.intro),
        p(guide.stages.ready.say),
        p(`${guide.guessLegend} ${purrGuesses.map(guide.guessOption).join(' / ')}`),
      ],
    },
    ...scopes.map((scope) => {
      const trace = repeatTrace(scopePlan(scope))
      return {
        title: `${guide.moveLegend}: ${guide.scopeLabels[scope]}`,
        blocks: [
          ...repeatBlocks(
            (language) => scopeCode(language, scope),
            guide.codeTitle,
            guide.lineLabel,
          ),
          ...(answers
            ? [
                p(`${guide.traceTitle}:`),
                ol(traceItems(trace, guide.actions, guide.round, guide.afterRound)),
                p(guide.scene(timesRun(trace, 'purr'))),
              ]
            : []),
        ],
      }
    }),
    ...(answers
      ? [
          {
            title: w.outcomes,
            blocks: [
              ul(
                scopes.map((scope) =>
                  w.arrow(
                    guide.scopeLabels[scope],
                    `${guide.actions.pet} ${scopeTimes} / ${guide.actions.purr} ${timesRun(repeatTrace(scopePlan(scope)), 'purr')}`,
                  ),
                ),
              ),
              p(`**${guide.stages.done.title}** ${guide.stages.done.say}`),
            ],
          },
        ]
      : []),
  ]
}

function loopNotifySections(guide: LoopNotifyGuide, answers: boolean): readonly Section[] {
  const w = words[guide.locale]
  return [
    {
      title: w.setup,
      blocks: [
        p(guide.simulation),
        p(guide.request),
        p(guide.intro),
        ...repeatBlocks(
          (language) => notifyCode(language, 3, 'inside'),
          guide.codeTitle,
          guide.lineLabel,
        ),
        ul([
          `${guide.moveLegend}: ${scopes.map((scope) => guide.scopeLabels[scope]).join(' / ')}`,
          `${guide.photosLegend}: ${photoChoices.map(guide.photosOption).join(' / ')}`,
        ]),
        p(guide.stages.ready.say),
      ],
    },
    ...(answers
      ? [
          {
            title: w.outcomes,
            blocks: [
              ul(
                scopes.flatMap((scope) =>
                  photoChoices.map((photos) =>
                    w.arrow(
                      `${guide.scopeLabels[scope]}, ${guide.photosOption(photos)}`,
                      guide.ran(
                        photos,
                        noticesIn({
                          notify: scope,
                          photos,
                          trace: repeatTrace(notifyPlan(photos, scope)),
                        }),
                      ),
                    ),
                  ),
                ),
              ),
              ...repeatBlocks(
                (language) => notifyCode(language, 3, 'after'),
                guide.codeTitle,
                guide.lineLabel,
              ),
              p(`**${guide.stages.done.title}** ${guide.stages.done.say}`),
            ],
          },
        ]
      : []),
  ]
}

function counterexampleSections(guide: CounterexampleGuide, answers: boolean): readonly Section[] {
  const w = words[guide.locale]
  const yesNo = (value: boolean) => guide.fitsLabel[value ? 'yes' : 'no']
  const fixed = operators.find(
    (operator) =>
      operator !== suggested &&
      guide.names.every((name) => fits(operator, nameLength(name)) === shouldFit(nameLength(name))),
  )
  return [
    {
      title: w.setup,
      blocks: [
        p(guide.fictional),
        p(`${guide.request.who}: ${guide.request.text}`),
        p(`${guide.reply.who}: ${guide.reply.text} ${guide.reply.tested}`),
        ...codeLanguages.map((language): Block => ({
          kind: 'code',
          label: guide.codeTitle(syntaxes[language].label),
          fence: syntaxes[language].mdFence,
          lines: counterexampleCode(language, suggested),
        })),
        p(guide.rule),
        p(`${guide.testsTitle}: ${guide.names.join(' / ')}`),
        p(guide.intro),
      ],
    },
    ...(answers
      ? [
          {
            title: w.outcomes,
            blocks: [
              ul(
                guide.names.map((name) => {
                  const length = nameLength(name)
                  const got = fits(suggested, length)
                  const verdict =
                    got === shouldFit(length) ? guide.verdict.pass : guide.verdict.fail
                  return `${name} (${guide.letters(length)}): ${yesNo(shouldFit(length))} / ${guide.said(got)} → ${verdict}`
                }),
              ),
              ...(fixed ? [p(`${guide.operatorLabel}: \`${suggested}\` → \`${fixed}\``)] : []),
              p(`**${guide.stages.done.title}** ${guide.stages.done.say}`),
            ],
          },
        ]
      : []),
  ]
}

function hintLines(guide: ExperimentGuide): readonly string[] {
  switch (guide.slug) {
    case 'input-output':
      return [
        guide.hints.wire(guide.inputs.bell.label, guide.outputs.lamp.shows),
        guide.hints.guess(guide.inputs.bell.label),
      ]
    case 'state':
      return [guide.hints.lamp(guide.lamp.now(false)), guide.hints.jar(guide.jar.now(0))]
    case 'save':
      return [guide.hints.lost, guide.hints.kept, guide.hints.unchanged]
    case 'conditions':
      return [guide.hints.miss(guide.programs.meal.test, guide.programs.meal.values.true)]
    case 'loop-count':
      return [guide.hints.sameCount]
    case 'loop-scope':
      return guide.hints.miss
    case 'loop-notify':
      return guide.hints.tooMany
    case 'counterexample':
      return [guide.hints.wrongRule, guide.hints.fixing]
  }
}

function checkLabels(guide: ExperimentGuide): readonly string[] {
  return Object.values(guide.checks)
}

// The whole lesson as one list of sections: the page's text version and the Markdown share it.
export function experimentDoc(guide: ExperimentGuide, answers = true): readonly Section[] {
  const t = ui[guide.locale].md
  return [
    { title: t.goal, blocks: [p(guide.goal)] },
    { title: t.known, blocks: [ul(guide.known)] },
    { title: t.unknown, blocks: [ul(guide.unknown)] },
    {
      title: t.steps,
      blocks: [p(guide.intro), p(`${guide.checksTitle}:`), ol(checkLabels(guide))],
    },
    ...experimentSections(guide, answers),
    ...(answers ? [{ title: t.hint, blocks: [ul(hintLines(guide))] }] : []),
    {
      title: guide.project.title,
      blocks: [p(guide.project.intro), ol(guide.project.steps)],
    },
    {
      title: t.asks,
      blocks: [ul([...guide.asks, guide.project].map((ask) => `${ask.label}: ${ask.request}`))],
    },
  ]
}

function blockMarkdown(block: Block): readonly string[] {
  switch (block.kind) {
    case 'p':
      return [block.text]
    case 'list':
      return block.items.map((item, i) => `${block.ordered ? `${i + 1}.` : '-'} ${item}`)
    case 'code':
      return [`${block.label}:`, '', '```' + block.fence, ...block.lines, '```']
  }
}

export function experimentMarkdown(guide: ExperimentGuide, answers = true): string {
  return [
    `# ${guide.title}`,
    '',
    `Nyanbit · ${lessonPath(guide)}`,
    '',
    guide.summary,
    '',
    ...experimentDoc(guide, answers).flatMap((section) => [
      `## ${section.title}`,
      '',
      ...section.blocks.flatMap((block) => [...blockMarkdown(block), '']),
    ]),
  ].join('\n')
}
