import { ui } from '../i18n'
import { lessonPath } from '../lesson/catalog'
import { codeText, gameCode, ruleCondition } from './code'
import { phases, type GraduationGuide } from './guide'
import { defaultLogic, statIds, type GameLogic, type StatId } from './model'

const signed = (n: number) => (n > 0 ? `+${n}` : String(n))

/** The rules in words, one line each, as the page and the Markdown describe them. */
export function logicLines(guide: GraduationGuide, logic: GameLogic): readonly string[] {
  const { stat, care } = guide.code
  const b = guide.builder
  const values = (v: Readonly<Record<StatId, number>>, all: boolean) =>
    statIds
      .filter((s) => all || v[s] !== 0)
      .map((s) => `${stat[s]} ${all ? v[s] : signed(v[s])}`)
      .join(', ') || guide.code.comments.nothing
  return [
    `${b.start}: ${values(logic.start, true)}`,
    ...logic.actions.map((id) => `${care[id]}: ${values(logic.effects[id], false)}`),
    `${b.favorite}: ${care[logic.favorite]}`,
    `${b.daily}: ${values(logic.daily, false)}`,
    ...logic.rules.map(
      (rule, i) =>
        `${b.rule(i + 1)}: ${guide.code.comments.rule(i + 1, ruleCondition(rule, guide.code))} → ${stat[rule.change]} ${signed(rule.by)}`,
    ),
    guide.play.goal(stat[logic.goal.stat], logic.goal.reach, logic.goal.days),
  ]
}

export function graduationMarkdown(guide: GraduationGuide): string {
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
    ...phases.flatMap((phase) => [
      `### ${guide.phases[phase].title}`,
      '',
      guide.phases[phase].lead,
      '',
      `- ${guide.checklist[phase]}`,
      '',
    ]),
    `## ${guide.manuscript.rulesTitle}`,
    '',
    ...logicLines(guide, defaultLogic).map((line) => `- ${line}`),
    '',
    `## ${guide.manuscript.sampleTitle}`,
    '',
    guide.manuscript.sampleLead,
    '',
    '```js',
    codeText(gameCode(defaultLogic, guide.code)).trimEnd(),
    '```',
    '',
    guide.builder.codeLead,
    '',
    guide.manuscript.safety,
    '',
    `## ${guide.test.reflectTitle}`,
    '',
    ...guide.test.reflect.map((item) => `- ${item}`),
    '',
    `## ${guide.phases.transfer.title}`,
    '',
    guide.transfer.intro,
    '',
    ...guide.transfer.steps.map((step, i) => `${i + 1}. ${step}`),
    '',
    `## ${t.asks}`,
    '',
    ...guide.asks.map((ask) => `- ${ask.label}: ${ask.request}`),
    '',
  ].join('\n')
}
