import { ui } from '../i18n'
import { lessonPath } from './catalog'
import { lessonRequests, programCode, type Lesson } from './types'

export function lessonMarkdown(lesson: Lesson): string {
  const t = ui[lesson.locale].md
  const out: string[] = [
    `# ${lesson.title}`,
    '',
    `Nyanbit · ${ui[lesson.locale].lessonLabel(lesson.number)} · ${lessonPath(lesson)}`,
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
  lesson.steps.forEach((step, i) => {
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
          choice.correct
            ? `- ${label} (${t.answer}): ${choice.why}`
            : `- ${label} (${t.hint}): ${choice.hint}`,
        )
      }
      out.push('')
    }
  })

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

export function aiPrompt(lesson: Lesson, askId: string): string {
  const ask = lessonRequests(lesson).find((candidate) => candidate.id === askId) ?? lesson.asks[0]
  if (!ask) throw new Error(`Lesson ${lesson.slug} has no AI requests`)
  const t = ui[lesson.locale].md
  const topics = lesson.unknown.join(lesson.locale === 'ja' ? '、' : ', ')
  return [
    ask.request,
    t.notYet(topics),
    '',
    '---',
    `${t.material}:`,
    '',
    lessonMarkdown(lesson),
  ].join('\n')
}
