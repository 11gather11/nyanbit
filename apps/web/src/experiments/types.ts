import type { Landmark } from '../lesson/activities'
import type { AiAsk, Locale } from '../lesson/types'

// Also the activity ids: saved progress is keyed by these, so they never change.
export const experimentSlugs = [
  'input-output',
  'state',
  'save',
  'conditions',
  'counterexample',
] as const
export type ExperimentSlug = (typeof experimentSlugs)[number]

export const experimentLandmarks: Readonly<Record<ExperimentSlug, Landmark>> = {
  'input-output': 'hill',
  state: 'hill',
  save: 'hill',
  conditions: 'forest',
  counterexample: 'lighthouse',
}

export type Stage = { readonly title: string; readonly say: string }

// What every experiment says around its own play area, in one language.
export type GuideCommon<S extends ExperimentSlug> = {
  readonly slug: S
  readonly locale: Locale
  readonly title: string
  readonly summary: string
  readonly minutes: number
  // What the learner does to clear it, shown on the map.
  readonly clear: string
  readonly goal: string
  readonly known: readonly string[]
  readonly unknown: readonly string[]
  readonly intro: string
  readonly checksTitle: string
  // Bringing the idea to a different place: the learner's own app.
  readonly project: AiAsk & {
    readonly title: string
    readonly intro: string
    readonly steps: readonly string[]
  }
  readonly asks: readonly AiAsk[]
}

// The text the page shows without its interaction, and what the Markdown carries.
export type Block =
  | { readonly kind: 'p'; readonly text: string }
  | { readonly kind: 'list'; readonly ordered: boolean; readonly items: readonly string[] }
  | {
      readonly kind: 'code'
      readonly label: string
      readonly fence: string
      readonly lines: readonly string[]
    }

export type Section = { readonly title: string; readonly blocks: readonly Block[] }

// One finished check the learner has shown, in the words the page uses.
export type Check = { readonly label: string; readonly done: boolean }

// Everything the shell around an experiment needs from its current state.
export type Status = {
  readonly stage: Stage
  readonly checks: readonly Check[]
  readonly hint: string | undefined
  readonly cleared: boolean
  // What the screen shows now, for the AI prompt.
  readonly now: string
  // What the learner's last action produced, in the words the page showed.
  readonly observed: string | undefined
}
