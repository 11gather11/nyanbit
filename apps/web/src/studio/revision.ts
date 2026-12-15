import { cleanCard, issue, sameCard, testCard, type Card, type FieldTest } from './card'

export type Person = 'self' | 'other' | 'standIn'
export type Spot = 'question' | 'reply' | 'empty' | number
export type Choice = 'before' | 'after'
export type Review = {
  readonly before: Card
  readonly trial: FieldTest
  readonly person: Person
  readonly spot: Spot
  readonly value: string
} & (
  | { readonly stage: 'changing' | 'compared' }
  | { readonly stage: 'kept'; readonly choice: Choice }
)

export function revisionText(card: Card, spot: Spot) {
  return typeof spot === 'number' ? (card.options[spot] ?? '') : card[spot]
}

export function revision({ before, trial, spot, value }: Review) {
  const draft: Card =
    typeof spot === 'number'
      ? { ...before, options: before.options.map((v, i) => (i === spot ? value : v)) }
      : { ...before, [spot]: value }
  const after = cleanCard(draft)
  const problem = issue(draft)
  if (problem) return { ok: false as const, reason: problem }
  if (sameCard(before, after)) return { ok: false as const, reason: 'unchanged' as const }
  const result = testCard(after, 'getAll', trial.checked)
  return { ok: true as const, after, result }
}
