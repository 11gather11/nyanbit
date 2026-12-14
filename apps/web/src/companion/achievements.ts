import type { Growth, Wear } from './look'

// Everything here is derived again on every render from what is stored, so a learner who cleared
// lessons before the cat existed has it all at once, and clearing the same lesson twice adds nothing.
export type Standing = {
  // Activity ids the learner has cleared, as stored. Ids the catalog does not list are ignored.
  readonly cleared: ReadonlySet<string>
  readonly owner: boolean
  readonly firstFix: boolean
}

// Only what the cat needs from each activity, so new activities count without changes here.
export type CatalogEntry = {
  readonly id: string
  readonly code: 'none' | 'read' | 'write'
}

export const achievementIds = [
  'owner',
  'firstClear',
  'growing',
  'codeReader',
  'codeWriter',
  'bugFixer',
  'grown',
] as const
export type AchievementId = (typeof achievementIds)[number]

type Facts = {
  readonly count: number
  readonly codes: ReadonlySet<CatalogEntry['code']>
} & Standing

// The order is the order they are shown and the order "next" is picked in.
const rules: Readonly<
  Record<AchievementId, { readonly earned: (facts: Facts) => boolean; readonly reward?: Wear }>
> = {
  owner: { earned: (f) => f.owner },
  firstClear: { earned: (f) => f.count >= 1, reward: 'flower' },
  growing: { earned: (f) => f.count >= growthAt.young, reward: 'scarf' },
  codeReader: { earned: (f) => f.codes.has('read'), reward: 'glasses' },
  codeWriter: { earned: (f) => f.codes.has('write'), reward: 'beret' },
  bugFixer: { earned: (f) => f.firstFix, reward: 'star' },
  grown: { earned: (f) => f.count >= growthAt.adult, reward: 'crown' },
}

// Cleared activities needed for each stage.
export const growthAt: Readonly<Record<Growth, number>> = { kitten: 0, young: 2, adult: 5 }

// Worn from the start, so the very first cat can already wear something.
export const starterWear: Wear = 'bow'

export type Achievement = {
  readonly id: AchievementId
  readonly earned: boolean
  readonly reward: Wear | undefined
}

export type CompanionView = {
  readonly count: number
  readonly growth: Growth
  // Cleared activities still needed for the next stage; undefined once grown.
  readonly toNextGrowth: number | undefined
  readonly achievements: readonly Achievement[]
  readonly unlocked: ReadonlySet<Wear>
  // The first achievement not earned yet, in display order.
  readonly next: Achievement | undefined
}

export function viewCompanion(catalog: readonly CatalogEntry[], standing: Standing): CompanionView {
  const done = catalog.filter((activity) => standing.cleared.has(activity.id))
  const facts: Facts = {
    ...standing,
    firstFix: standing.firstFix || done.some((activity) => activity.id === 'debugging'),
    count: done.length,
    codes: new Set(done.map((activity) => activity.code)),
  }
  const achievements = achievementIds.map((id) => ({
    id,
    earned: rules[id].earned(facts),
    reward: rules[id].reward,
  }))
  const growth = growthFor(facts.count)
  const nextGrowth = growth === 'kitten' ? 'young' : growth === 'young' ? 'adult' : undefined
  return {
    count: facts.count,
    growth,
    toNextGrowth: nextGrowth && growthAt[nextGrowth] - facts.count,
    achievements,
    unlocked: new Set([
      starterWear,
      ...achievements.flatMap((a) => (a.earned && a.reward ? [a.reward] : [])),
    ]),
    next: achievements.find((a) => !a.earned),
  }
}

export function growthFor(count: number): Growth {
  if (count >= growthAt.adult) return 'adult'
  if (count >= growthAt.young) return 'young'
  return 'kitten'
}

/** What clearing `id` just added, compared with the same standing before it was cleared. */
export function gainedBy(
  catalog: readonly CatalogEntry[],
  standing: Standing,
  id: string,
): readonly Achievement[] {
  const without = new Set(standing.cleared)
  without.delete(id)
  const before = viewCompanion(catalog, { ...standing, cleared: without }).achievements
  return viewCompanion(catalog, standing).achievements.filter(
    (achievement, i) => achievement.earned && !before[i]?.earned,
  )
}
