import type { Lesson, Locale } from './types'
import { variablesEn } from './variables.en'
import { variablesJa } from './variables.ja'

export const lessons: readonly Lesson[] = [variablesJa, variablesEn]

export function findLesson(locale: Locale, slug: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.locale === locale && lesson.slug === slug)
}

export function lessonPath(lesson: Pick<Lesson, 'locale' | 'slug'>): string {
  return `/${lesson.locale}/lessons/${lesson.slug}/`
}

export function lessonMarkdownPath(lesson: Pick<Lesson, 'locale' | 'slug'>): string {
  return `/${lesson.locale}/lessons/${lesson.slug}.md`
}
