import { statIds, type CareId, type GameLogic, type Rule, type StatId } from './model'

// The learner's rules written out as JavaScript. Only numbers and fixed ids from `GameLogic` and
// comments from this site's own words reach it, so nothing the learner typed is ever code.

export const codeParts = [
  'start',
  'goal',
  'favorite',
  'actions',
  'endOfDay',
  'care',
  'judge',
  'change',
  'playtest',
] as const
export type CodePart = (typeof codeParts)[number]

export type CodeSection = { readonly part: CodePart; readonly lines: readonly string[] }

export type CodeWords = {
  readonly stat: Readonly<Record<StatId, string>>
  readonly care: Readonly<Record<CareId, string>>
  readonly comments: {
    readonly start: string
    readonly goal: (stat: string, reach: number, days: number) => string
    readonly favorite: (care: string) => string
    readonly actions: string
    readonly nothing: string
    readonly endOfDay: string
    readonly rule: (n: number, condition: string) => string
    readonly care: string
    readonly judge: string
    readonly change: string
    readonly playtest: string
  }
  readonly compare: { readonly atMost: string; readonly atLeast: string }
}

const signed = (n: number) => (n > 0 ? `+${n}` : String(n))
const str = (id: string) => JSON.stringify(id)
const stats = (values: Readonly<Record<StatId, number>>) =>
  `{ ${statIds.map((s) => `${s}: ${values[s]}`).join(', ')} }`

export function ruleCondition(rule: Rule, words: CodeWords): string {
  return words.compare[rule.compare]
    .replace('{stat}', words.stat[rule.stat])
    .replace('{value}', String(rule.value))
}

export function ruleLine(rule: Rule): string {
  const op = rule.compare === 'atMost' ? '<=' : '>='
  return `if (cat.${rule.stat} ${op} ${rule.value}) change(cat, ${str(rule.change)}, ${signed(rule.by)})`
}

export function gameCode(logic: GameLogic, words: CodeWords): readonly CodeSection[] {
  const c = words.comments
  const changes = (values: Readonly<Record<StatId, number>>, indent: string) =>
    statIds
      .filter((stat) => values[stat] !== 0)
      .map((stat) => `${indent}change(cat, ${str(stat)}, ${signed(values[stat])})`)
  return [
    { part: 'start', lines: [`// ${c.start}`, `const start = ${stats(logic.start)}`] },
    {
      part: 'goal',
      lines: [
        `// ${c.goal(words.stat[logic.goal.stat], logic.goal.reach, logic.goal.days)}`,
        `const goal = { stat: ${str(logic.goal.stat)}, reach: ${logic.goal.reach}, days: ${logic.goal.days} }`,
      ],
    },
    {
      part: 'favorite',
      lines: [
        `// ${c.favorite(words.care[logic.favorite])}`,
        `const favorite = ${str(logic.favorite)}`,
      ],
    },
    {
      part: 'actions',
      lines: [
        `// ${c.actions}`,
        'const actions = {',
        ...logic.actions.flatMap((action) => {
          const body = changes(logic.effects[action], '    ')
          return [
            `  // ${words.care[action]}`,
            `  ${action}(cat) {`,
            ...(body.length > 0 ? body : [`    // ${c.nothing}`]),
            '  },',
          ]
        }),
        '}',
      ],
    },
    {
      part: 'endOfDay',
      lines: [
        `// ${c.endOfDay}`,
        'function endOfDay(cat) {',
        ...changes(logic.daily, '  '),
        ...logic.rules.flatMap((rule, i) => [
          `  // ${c.rule(i + 1, ruleCondition(rule, words))}`,
          `  ${ruleLine(rule)}`,
        ]),
        '}',
      ],
    },
    {
      part: 'care',
      lines: [
        `// ${c.care}`,
        'function care(cat, action) {',
        '  actions[action](cat)',
        '  if (action === favorite) change(cat, "joy", +1)',
        '  endOfDay(cat)',
        '  cat.day += 1',
        '  return judge(cat)',
        '}',
      ],
    },
    {
      part: 'judge',
      lines: [
        `// ${c.judge}`,
        'function judge(cat) {',
        `  for (const stat of ${JSON.stringify(statIds).replaceAll(',', ', ')}) {`,
        '    if (cat[stat] <= 0) return { end: "lost", stat }',
        '  }',
        '  if (cat[goal.stat] >= goal.reach) return { end: "win" }',
        '  if (cat.day >= goal.days) return { end: "timeUp" }',
        '  return null',
        '}',
      ],
    },
    {
      part: 'change',
      lines: [
        `// ${c.change}`,
        'function change(cat, stat, by) {',
        '  cat[stat] = Math.min(10, Math.max(0, cat[stat] + by))',
        '}',
      ],
    },
    {
      part: 'playtest',
      lines: [
        `// ${c.playtest}`,
        'function playtest(choices) {',
        '  const cat = { ...start, day: 0 }',
        '  for (const action of choices) {',
        '    const result = care(cat, action)',
        '    if (result) return result',
        '  }',
        '  return { end: "unfinished" }',
        '}',
      ],
    },
  ]
}

export function codeText(sections: readonly CodeSection[]): string {
  return sections.map((section) => section.lines.join('\n')).join('\n\n') + '\n'
}
