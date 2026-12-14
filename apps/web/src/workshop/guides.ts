import { locales, type Locale } from '../lesson/types'
import { arrays } from './lessons/arrays'
import { dataTypes } from './lessons/dataTypes'
import { debugging } from './lessons/debugging'
import { functions } from './lessons/functions'
import { loops } from './lessons/loops'
import { objects } from './lessons/objects'
import type { LessonText, WorkshopLesson } from './model'
import { workshopSlugs, type WorkshopSlug } from './slugs'

const lessons: Readonly<Record<WorkshopSlug, WorkshopLesson>> = {
  'data-types': dataTypes,
  loops,
  functions,
  arrays,
  objects,
  debugging,
}

export type WorkshopGuide = {
  readonly locale: Locale
  readonly slug: WorkshopSlug
  readonly title: string
  readonly summary: string
  readonly lesson: WorkshopLesson
  readonly text: LessonText<string>
}

/** Every workshop in every locale, in the order they build on each other. */
export const workshops: readonly WorkshopGuide[] = locales.flatMap((locale) =>
  workshopSlugs.map((slug) => {
    const lesson = lessons[slug]
    const text = lesson.text[locale]
    return { locale, slug, title: text.title, summary: text.summary, lesson, text }
  }),
)

export function findWorkshop(locale: Locale, slug: string): WorkshopGuide | undefined {
  return workshops.find((guide) => guide.locale === locale && guide.slug === slug)
}

// The same URLs as the catalog's lessonPath; not imported from there because the catalog lists these.
export const workshopPath = (guide: WorkshopGuide) => `/${guide.locale}/lessons/${guide.slug}/`
export const workshopMarkdownPath = (guide: WorkshopGuide) =>
  `/${guide.locale}/lessons/${guide.slug}.md`
