import type { FirstSteps } from './firstSteps'
import { firstStepsEn } from './firstSteps.en'
import { firstStepsJa } from './firstSteps.ja'
import type { PlaygroundGuide } from './playground'
import { playgroundEn } from './playground.en'
import { playgroundJa } from './playground.ja'
import type { SequenceGuide } from './sequence'
import { sequenceEn } from './sequence.en'
import { sequenceJa } from './sequence.ja'
import type { Lesson, Locale } from './types'
import { variablesEn } from './variables.en'
import { variablesJa } from './variables.ja'

export const lessons: readonly Lesson[] = [variablesJa, variablesEn]

export const firstSteps: readonly FirstSteps[] = [firstStepsJa, firstStepsEn]

export const sequences: readonly SequenceGuide[] = [sequenceJa, sequenceEn]

export const playgrounds: readonly PlaygroundGuide[] = [playgroundJa, playgroundEn]

export function findPlayground(locale: Locale): PlaygroundGuide | undefined {
  return playgrounds.find((guide) => guide.locale === locale)
}

export function findSequence(locale: Locale): SequenceGuide | undefined {
  return sequences.find((guide) => guide.locale === locale)
}

export function findFirstSteps(locale: Locale): FirstSteps | undefined {
  return firstSteps.find((guide) => guide.locale === locale)
}

export function findLesson(locale: Locale, slug: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.locale === locale && lesson.slug === slug)
}

export function lessonPath(lesson: { readonly locale: Locale; readonly slug: string }): string {
  return `/${lesson.locale}/lessons/${lesson.slug}/`
}

export function lessonMarkdownPath(lesson: {
  readonly locale: Locale
  readonly slug: string
}): string {
  return `/${lesson.locale}/lessons/${lesson.slug}.md`
}
