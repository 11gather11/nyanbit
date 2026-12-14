import type { AiAsk, Locale, Toy } from '../lesson/types'
import type { CodePart, CodeWords } from './code'
import type { ExportWords } from './exportHtml'
import type { CareId, PresetId, StatId } from './model'

export const phases = ['build', 'play', 'test', 'keep', 'transfer'] as const
export type Phase = (typeof phases)[number]

// The parts of the builder; each one lights up the code it becomes.
export const groups = ['cat', 'care', 'day', 'goal'] as const
export type Group = (typeof groups)[number]

export const groupParts: Readonly<Record<Group, readonly CodePart[]>> = {
  cat: ['start', 'favorite'],
  care: ['actions'],
  day: ['endOfDay'],
  goal: ['goal', 'judge'],
}

export type GraduationGuide = {
  readonly slug: 'cat-game'
  readonly locale: Locale
  readonly title: string
  readonly summary: string
  readonly goal: string
  readonly known: readonly string[]
  readonly unknown: readonly string[]
  readonly intro: string
  readonly defaultName: string
  readonly phases: Readonly<Record<Phase, { readonly title: string; readonly lead: string }>>
  // What finishing each phase means, shown as a checklist.
  readonly checklist: Readonly<Record<Phase, string>>
  readonly code: CodeWords
  readonly toy: Readonly<Record<Toy, string>>
  readonly presets: Readonly<Record<PresetId, { readonly label: string; readonly say: string }>>
  readonly builder: {
    readonly groups: Readonly<Record<Group, { readonly title: string; readonly lead: string }>>
    readonly name: string
    readonly nameHelp: (max: number) => string
    readonly nameInvalid: (max: number) => string
    readonly toy: string
    readonly favorite: string
    readonly presets: string
    readonly start: string
    readonly inGame: (care: string) => string
    readonly lastAction: string
    readonly effect: (care: string, stat: string) => string
    readonly daily: string
    readonly dailyStat: (stat: string) => string
    readonly rules: string
    readonly rule: (n: number) => string
    readonly ruleIf: string
    readonly ruleValue: string
    readonly ruleCompare: string
    readonly ruleThen: string
    readonly ruleBy: string
    readonly compare: Readonly<Record<'atMost' | 'atLeast', string>>
    readonly addRule: string
    readonly removeRule: (n: number) => string
    readonly noRules: string
    readonly rulesFull: (max: number) => string
    readonly goalStat: string
    readonly goalReach: string
    readonly goalDays: string
    readonly reset: string
    readonly codeTitle: string
    readonly codeLead: string
    readonly codeNow: (group: string) => string
    readonly checkTitle: string
    readonly checkLead: string
    readonly issues: {
      readonly noWin: string
      readonly instantWin: string
      readonly noFail: string
      readonly idleRule: (n: number) => string
      readonly favoriteMissing: (care: string) => string
      readonly none: string
    }
    readonly showWin: string
    readonly winPath: (path: string) => string
  }
  readonly play: {
    readonly day: (day: number, days: number) => string
    readonly goal: (stat: string, reach: number, days: number) => string
    readonly careLegend: string
    readonly statValue: (stat: string, value: number) => string
    readonly catLabel: (name: string) => string
    readonly outcome: {
      readonly win: string
      readonly lost: (stat: string) => string
      readonly timeUp: string
    }
    readonly again: string
    readonly restarted: string
    readonly turnTitle: (day: number, care: string) => string
    readonly source: {
      readonly care: (care: string) => string
      readonly favorite: string
      readonly daily: string
      readonly rule: (n: number) => string
    }
    readonly change: (stat: string, by: string, to: number) => string
    readonly checked: (n: number, condition: string, seen: number, passed: boolean) => string
    readonly noChange: string
    readonly logTitle: string
    readonly empty: string
    readonly recorded: (n: number) => string
  }
  readonly test: {
    readonly checks: {
      readonly built: string
      readonly win: string
      readonly fail: string
    }
    readonly empty: string
    readonly record: (n: number) => string
    readonly presses: string
    readonly played: string
    readonly now: string
    readonly changed: string
    readonly unfinished: string
    readonly remove: (n: number) => string
    readonly run: string
    readonly ready: string
    readonly ran: (same: number, changed: number) => string
    readonly compareTitle: string
    readonly compareLead: string
    readonly compareNeed: string
    readonly win: (n: number) => string
    readonly fail: (n: number) => string
    readonly dayHead: string
    readonly firstDiff: (day: number, a: string, b: string) => string
    readonly sameStart: string
    readonly reflectTitle: string
    readonly reflect: readonly string[]
  }
  readonly keep: {
    readonly save: string
    readonly saved: (revision: number) => string
    readonly saveFailed: string
    readonly unsaved: string
    readonly upToDate: (revision: number) => string
    readonly neverSaved: string
    readonly revisions: string
    readonly revision: (revision: number, when: string) => string
    readonly open: (revision: number) => string
    readonly opened: (revision: number) => string
    readonly discard: (revision: number) => string
    readonly download: string
    readonly downloadLead: string
    readonly downloaded: string
    readonly import: string
    readonly importLead: string
    readonly imported: string
    readonly importFailed: string
    readonly note: string
    readonly noteHelp: (max: number) => string
  }
  readonly transfer: {
    readonly intro: string
    readonly steps: readonly string[]
    readonly ask: string
  }
  readonly manuscript: {
    readonly rulesTitle: string
    readonly sampleTitle: string
    readonly sampleLead: string
    readonly safety: string
  }
  readonly export: ExportWords
  readonly asks: readonly AiAsk[]
}

export function statLabel(guide: GraduationGuide, stat: StatId): string {
  return guide.code.stat[stat]
}

export function careLabel(guide: GraduationGuide, care: CareId): string {
  return guide.code.care[care]
}
