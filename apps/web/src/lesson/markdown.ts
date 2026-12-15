import { experiments } from '../experiments/catalog'
import { experimentMarkdown } from '../experiments/doc'
import { graduations } from '../graduation/catalog'
import { graduationMarkdown } from '../graduation/markdown'
import { ui } from '../i18n'
import { stations, studioPath, studioMarkdown } from '../studio/catalog'
import { workshops } from '../workshop/guides'
import { workshopMarkdown } from '../workshop/text'
import { activityPath, unitLabel, following } from './activities'
import {
  findLesson,
  firstSteps,
  lessonMarkdownPath,
  lessonPath,
  lessons,
  playgrounds,
  sequences,
} from './catalog'
import { reactions, type FirstSteps } from './firstSteps'
import { exampleProgram, type PlaygroundGuide } from './playground'
import { codeLanguages, compareLines, practiceText, startLine, syntaxes } from './practice'
import {
  intendedOrder,
  sequenceActions,
  viewSequence,
  type SequenceAction,
  type SequenceGuide,
} from './sequence'
import { lessonRequests, locales, programCode, type Lesson } from './types'

// `hint` gives the text an AI may see while the learner is stuck at step `at`: nothing past that
// step, no mark on the right choice and no finished practice line.
export function lessonMarkdown(lesson: Lesson, hint?: { readonly at: number }): string {
  const t = ui[lesson.locale].md
  const out: string[] = [
    `# ${lesson.title}`,
    '',
    `Nyanbit · ${unitLabel(lesson.locale, 'variables')} · ${lessonPath(lesson)}`,
    '',
    lesson.summary,
    '',
    `## ${t.goal}`,
    '',
    lesson.goal,
    '',
    `## ${t.known}`,
    '',
    ...lesson.known.map((item) => `- ${item}`),
    '',
    `## ${t.unknown}`,
    '',
    ...lesson.unknown.map((item) => `- ${item}`),
    '',
    `## ${t.code}`,
    '',
  ]

  for (const program of Object.values(lesson.programs)) {
    out.push(`### ${program.title}`, '', '```js', ...programCode(program), '```', '')
  }

  out.push(`## ${t.steps}`, '')
  lesson.steps.slice(0, hint ? hint.at + 1 : undefined).forEach((step, i) => {
    out.push(
      `### ${i + 1}. ${step.title}`,
      '',
      `${t.scene}: ${step.scene}`,
      '',
      ...step.say.flatMap((p) => [p, '']),
    )
    if (step.choices) {
      out.push(`${t.choices}:`, '')
      for (const choice of step.choices) {
        const label = choice.code ? `${choice.label} \`${choice.code}\`` : choice.label
        out.push(
          hint
            ? `- ${label}`
            : choice.correct
              ? `- ${label} (${t.answer}): ${choice.why}`
              : `- ${label} (${t.hint}): ${choice.hint}`,
        )
      }
      out.push('')
    }
  })

  const { practice } = lesson
  if (practice) {
    const p = practiceText[lesson.locale]
    out.push(
      `## ${practice.title}`,
      '',
      practice.intro,
      '',
      `${p.task}: ${practice.task}`,
      '',
      p.notFree,
      '',
    )
    for (const language of codeLanguages) {
      const syntax = syntaxes[language]
      const lines = hint
        ? [syntax.declare(JSON.stringify(practice.first)), startLine(practice, language)]
        : compareLines(practice, language)
      out.push(
        `### ${syntax.label}`,
        '',
        '```' + syntax.mdFence,
        ...lines,
        '```',
        '',
        p.notes[language],
        '',
      )
    }
  }

  const { project } = lesson
  out.push(
    '## ' + project.title,
    '',
    project.intro,
    '',
    ...project.steps.map((step, i) => i + 1 + '. ' + step),
    '',
  )
  out.push(
    `## ${t.asks}`,
    '',
    ...lessonRequests(lesson).map((ask) => `- ${ask.label}: ${ask.request}`),
    '',
  )
  return out.join('\n')
}

export function firstStepsMarkdown(guide: FirstSteps): string {
  const next = following('first-steps')
  const shortcut = findLesson(guide.locale, 'variables')
  return [
    `# ${guide.title}`,
    '',
    `Nyanbit · ${lessonPath(guide)}`,
    '',
    guide.summary,
    '',
    `## ${ui[guide.locale].md.goal}`,
    '',
    guide.goal,
    '',
    `## ${ui[guide.locale].md.steps}`,
    '',
    ...guide.checklist.map((item, i) => `${i + 1}. ${item}`),
    '',
    `## ${guide.chooseLegend}`,
    '',
    ...reactions.map((id) => `- ${guide.reactions[id].label}: ${guide.reactions[id].result}`),
    '',
    ...(['start', 'first', 'pending', 'changed'] as const).flatMap((stage) => [
      `### ${guide.stages[stage].title}`,
      '',
      guide.stages[stage].say,
      '',
    ]),
    `## ${guide.next.title}`,
    '',
    guide.next.body,
    '',
    ...(next ? [`- ${guide.next.label}: ${activityPath(next, guide.locale)}`] : []),
    ...(shortcut ? [`- ${guide.shortcut.label}: ${lessonPath(shortcut)}`] : []),
    '',
  ].join('\n')
}

// Both orders run to the end, the one the lesson starts with first.
export function sequenceOrders(): readonly (readonly SequenceAction[])[] {
  return [[...intendedOrder].reverse(), intendedOrder]
}

// The same lesson as the page. Without answers it leaves out how each order ends.
export function sequenceMarkdown(guide: SequenceGuide, answers = true): string {
  const t = ui[guide.locale].md
  const arrow = (order: readonly SequenceAction[]) =>
    order.map((action) => guide.actions[action].label).join(' → ')
  return [
    `# ${guide.title}`,
    '',
    `Nyanbit · ${lessonPath(guide)}`,
    '',
    guide.summary,
    '',
    `## ${t.goal}`,
    '',
    guide.goal,
    '',
    `## ${t.known}`,
    '',
    ...guide.known.map((item) => `- ${item}`),
    '',
    `## ${t.unknown}`,
    '',
    ...guide.unknown.map((item) => `- ${item}`),
    '',
    `## ${t.steps}`,
    '',
    guide.intro,
    '',
    `${guide.listLegend}:`,
    '',
    ...sequenceActions.map((action) => `- ${guide.actions[action].label}`),
    '',
    guide.stages.ready.say,
    '',
    ...(answers
      ? [
          `## ${guide.orders.title}`,
          '',
          ...sequenceOrders().flatMap((order) => {
            const view = viewSequence({ order, ran: order.length })
            const stage = guide.stages[view.outcome]
            return [
              `### ${guide.orders.label(arrow(order))}`,
              '',
              ...view.trace.map(
                (step, i) =>
                  `${i + 1}. ${guide.actions[step.action].label}: ${guide.actions[step.action].result(step.after)}`,
              ),
              '',
              `**${stage.title}** ${stage.say}`,
              ...(view.outcome === 'mismatch' ? ['', `${t.hint}: ${guide.hint}`] : []),
              '',
            ]
          }),
        ]
      : []),
    `## ${guide.project.title}`,
    '',
    guide.project.intro,
    '',
    ...guide.project.steps.map((step, i) => `${i + 1}. ${step}`),
    '',
    `## ${t.asks}`,
    '',
    ...[...guide.asks, guide.project].map((ask) => `- ${ask.label}: ${ask.request}`),
    '',
  ].join('\n')
}

// The same lesson as the page. Without answers it leaves out how the challenge turns out.
export function playgroundMarkdown(guide: PlaygroundGuide, answers = true): string {
  const t = ui[guide.locale].md
  return [
    `# ${guide.title}`,
    '',
    `Nyanbit · ${lessonPath(guide)}`,
    '',
    guide.summary,
    '',
    `## ${t.goal}`,
    '',
    guide.goal,
    '',
    `## ${t.known}`,
    '',
    ...guide.known.map((item) => `- ${item}`),
    '',
    `## ${t.unknown}`,
    '',
    ...guide.unknown.map((item) => `- ${item}`),
    '',
    `## ${t.steps}`,
    '',
    guide.intro,
    '',
    ...guide.steps.map((step, i) => `${i + 1}. ${step}`),
    '',
    `## ${guide.sample}`,
    '',
    ...codeLanguages.flatMap((language) => [
      `### ${syntaxes[language].label}`,
      '',
      '```' + syntaxes[language].mdFence,
      exampleProgram(language, guide.names),
      '```',
      '',
      guide.calls[language],
      '',
    ]),
    `## ${guide.limits.title}`,
    '',
    ...guide.limits.items.map((item) => `- ${item}`),
    '',
    ...(answers
      ? [
          `## ${guide.ok.match}`,
          '',
          guide.success,
          '',
          `## ${t.hint}`,
          '',
          `- ${guide.ok.empty} ${guide.hints.empty}`,
          `- ${guide.ok.firstChanged} ${guide.hints.firstChanged}`,
          '',
        ]
      : []),
    `## ${t.asks}`,
    '',
    ...guide.asks.map((ask) => `- ${ask.label}: ${ask.request}`),
    '',
  ].join('\n')
}

// Every page also served as Markdown, for the static build and the dev server alike.
export function markdownPages(): readonly { readonly path: string; readonly text: () => string }[] {
  return [
    ...locales.flatMap((locale) =>
      stations.map((station) => ({
        path: studioPath(locale, station.id).slice(0, -1) + '.md',
        text: () => studioMarkdown(locale, station),
      })),
    ),
    ...firstSteps.map((guide) => ({
      path: lessonMarkdownPath(guide),
      text: () => firstStepsMarkdown(guide),
    })),
    ...sequences.map((guide) => ({
      path: lessonMarkdownPath(guide),
      text: () => sequenceMarkdown(guide),
    })),
    ...playgrounds.map((guide) => ({
      path: lessonMarkdownPath(guide),
      text: () => playgroundMarkdown(guide),
    })),
    ...experiments.map((guide) => ({
      path: lessonMarkdownPath(guide),
      text: () => experimentMarkdown(guide),
    })),
    ...graduations.map((guide) => ({
      path: lessonMarkdownPath(guide),
      text: () => graduationMarkdown(guide),
    })),
    ...workshops.map((guide) => ({
      path: lessonMarkdownPath(guide),
      text: () => workshopMarkdown(guide),
    })),
    ...lessons.map((lesson) => ({
      path: lessonMarkdownPath(lesson),
      text: () => lessonMarkdown(lesson),
    })),
  ]
}
