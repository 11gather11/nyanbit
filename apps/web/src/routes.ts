import { experiments } from './experiments/catalog'
import { graduations } from './graduation/catalog'
import { ui } from './i18n'
import { activities, course, mapPath, units } from './lesson/activities'
import {
  findFirstSteps,
  findLesson,
  findPlayground,
  findSequence,
  firstSteps,
  lessonPath,
  lessons,
  playgrounds,
  sequences,
} from './lesson/catalog'
import type { FirstSteps } from './lesson/firstSteps'
import type { PlaygroundGuide } from './lesson/playground'
import type { SequenceGuide } from './lesson/sequence'
import { locales, type Lesson, type Locale } from './lesson/types'
import { notebookPath } from './notebook/starters'
import { changelogPath } from './releases'
import { findStation, stations, studioName, studioPath, type Station } from './studio/catalog'
import { workshops } from './workshop/guides'

export type Route =
  | { readonly kind: 'workshop'; readonly guide: (typeof workshops)[number] }
  | { readonly kind: 'graduation'; readonly guide: (typeof graduations)[number] }
  | { readonly kind: 'experiment'; readonly guide: (typeof experiments)[number] }
  | { readonly kind: 'home'; readonly locale: Locale }
  | { readonly kind: 'studio'; readonly locale: Locale; readonly station?: Station }
  | { readonly kind: 'notebook'; readonly locale: Locale }
  | { readonly kind: 'map'; readonly locale: Locale }
  | { readonly kind: 'changelog'; readonly locale: Locale }
  | { readonly kind: 'firstSteps'; readonly guide: FirstSteps }
  | { readonly kind: 'sequence'; readonly guide: SequenceGuide }
  | { readonly kind: 'playground'; readonly guide: PlaygroundGuide }
  | { readonly kind: 'lesson'; readonly lesson: Lesson }
  | { readonly kind: 'notFound' }

export function parseRoute(pathname: string): Route {
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length === 0 || (parts.length === 1 && parts[0] === 'index.html'))
    return { kind: 'home', locale: 'ja' }
  const [locale, section, slug, rest] = parts
  if (isLocale(locale) && (parts.length === 1 || (parts.length === 2 && section === 'index.html')))
    return { kind: 'home', locale }
  if (isLocale(locale) && (parts.length === 2 || (parts.length === 3 && slug === 'index.html'))) {
    if (section === 'studio') return { kind: 'studio', locale }
    if (section === 'notebook') return { kind: 'notebook', locale }
    if (section === 'map') return { kind: 'map', locale }
    if (section === 'changelog') return { kind: 'changelog', locale }
  }
  if (parts.length === 3 || (parts.length === 4 && rest === 'index.html')) {
    if (isLocale(locale) && section === 'studio') {
      const station = findStation(slug)
      if (station) return { kind: 'studio', locale, station }
    }
    if (isLocale(locale) && section === 'lessons' && slug !== undefined) {
      const experiment = experiments.find((g) => g.locale === locale && g.slug === slug)
      if (experiment) return { kind: 'experiment', guide: experiment }
      const graduation = graduations.find((g) => g.locale === locale && g.slug === slug)
      if (graduation) return { kind: 'graduation', guide: graduation }
      const workshop = workshops.find((g) => g.locale === locale && g.slug === slug)
      if (workshop) return { kind: 'workshop', guide: workshop }
      const guide = findFirstSteps(locale)
      if (guide?.slug === slug) return { kind: 'firstSteps', guide }
      const sequence = findSequence(locale)
      if (sequence?.slug === slug) return { kind: 'sequence', guide: sequence }
      const playground = findPlayground(locale)
      if (playground?.slug === slug) return { kind: 'playground', guide: playground }
      const lesson = findLesson(locale, slug)
      if (lesson) return { kind: 'lesson', lesson }
    }
  }
  return { kind: 'notFound' }
}

function isLocale(value: string | undefined): value is Locale {
  return (locales as readonly (string | undefined)[]).includes(value)
}

export function routeLocale(route: Route): Locale {
  switch (route.kind) {
    case 'lesson':
      return route.lesson.locale
    case 'experiment':
    case 'graduation':
    case 'workshop':
    case 'firstSteps':
    case 'sequence':
    case 'playground':
      return route.guide.locale
    case 'studio':
    case 'home':
    case 'notebook':
    case 'map':
    case 'changelog':
      return route.locale
    default:
      return 'ja'
  }
}

export type Head = { readonly title: string; readonly description: string; readonly lang: Locale }

export function routeHead(route: Route): Head {
  switch (route.kind) {
    case 'home':
      if (route.locale === 'en')
        return {
          title: 'Nyanbit | Learn to code with cats',
          description:
            'Build a checklist and a choice card with cats. Test AI suggestions, learn to code and improve your own app. Free, no account needed.',
          lang: 'en',
        }
      return {
        title: 'Nyanbit（ニャンビット）｜猫と学ぶソフトウェア開発',
        description:
          '猫と一緒に、チェックメモやおたずねカードを作ろう。AIの提案を自分で試し、使って直せる無料のプログラミング教材。',
        lang: 'ja',
      }
    case 'studio': {
      const { station, locale } = route
      return {
        title: `${station ? station.title[locale] + ' | ' : ''}${studioName[locale]} | Nyanbit`,
        description:
          station?.request[locale] ??
          (locale === 'ja'
            ? '猫のまちの相談を解いて、AIの案を試し、自分で使えるアプリを作ろう。'
            : 'Solve problems around town, test AI suggestions and build an app you can use.'),
        lang: locale,
      }
    }
    case 'notebook':
      return {
        title: route.locale === 'ja' ? 'わたしのチェックメモ | Nyanbit' : 'My checklist | Nyanbit',
        description:
          route.locale === 'ja'
            ? '印の言葉と、チェックした後の動きを自分で決めて、明日使えるメモを作ろう。'
            : 'Choose a label and decide what happens when you check an item. Make a list to use tomorrow.',
        lang: route.locale,
      }
    case 'map':
      return {
        title: `${course.title[route.locale]} | Nyanbit`,
        description: `${ui[route.locale].map.goal(course.goal[route.locale])} ${ui[route.locale].map.lead(units.length, activities.length)}`,
        lang: route.locale,
      }
    case 'changelog':
      return {
        title: `${ui[route.locale].changelog.title} | Nyanbit`,
        description: ui[route.locale].changelog.lead,
        lang: route.locale,
      }
    case 'experiment':
    case 'graduation':
    case 'workshop':
    case 'firstSteps':
    case 'sequence':
    case 'playground':
      return {
        title: `${route.guide.title} | Nyanbit`,
        description: route.guide.summary,
        lang: route.guide.locale,
      }
    case 'lesson':
      return {
        title: `${route.lesson.title} | Nyanbit`,
        description: route.lesson.summary,
        lang: route.lesson.locale,
      }
    case 'notFound':
      return { title: 'ページが見つかりません | Nyanbit', description: 'Nyanbit', lang: 'ja' }
  }
}

export function staticPages(): readonly { readonly file: string; readonly route: Route }[] {
  return [
    { file: 'index.html', route: { kind: 'home', locale: 'ja' } },
    ...locales.map((locale) => ({
      file: `${locale}/index.html`,
      route: { kind: 'home', locale } as const,
    })),
    ...locales.map((locale) => ({
      file: `${notebookPath(locale).slice(1)}index.html`,
      route: { kind: 'notebook', locale } as const,
    })),
    ...locales.flatMap((locale) => [
      {
        file: `${studioPath(locale).slice(1)}index.html`,
        route: { kind: 'studio', locale } as const,
      },
      ...stations.map((station) => ({
        file: `${studioPath(locale, station.id).slice(1)}index.html`,
        route: { kind: 'studio', locale, station } as const,
      })),
    ]),
    ...firstSteps.map((guide) => ({
      file: `${lessonPath(guide).slice(1)}index.html`,
      route: { kind: 'firstSteps', guide } as const,
    })),
    ...sequences.map((guide) => ({
      file: `${lessonPath(guide).slice(1)}index.html`,
      route: { kind: 'sequence', guide } as const,
    })),
    ...playgrounds.map((guide) => ({
      file: `${lessonPath(guide).slice(1)}index.html`,
      route: { kind: 'playground', guide } as const,
    })),
    ...experiments.map((guide) => ({
      file: `${lessonPath(guide).slice(1)}index.html`,
      route: { kind: 'experiment', guide } as const,
    })),
    ...graduations.map((guide) => ({
      file: `${lessonPath(guide).slice(1)}index.html`,
      route: { kind: 'graduation', guide } as const,
    })),
    ...workshops.map((guide) => ({
      file: `${lessonPath(guide).slice(1)}index.html`,
      route: { kind: 'workshop', guide } as const,
    })),
    ...lessons.map((lesson) => ({
      file: `${lessonPath(lesson).slice(1)}index.html`,
      route: { kind: 'lesson', lesson } as const,
    })),
    ...locales.map((locale) => ({
      file: `${mapPath(locale).slice(1)}index.html`,
      route: { kind: 'map', locale } as const,
    })),
    ...locales.map((locale) => ({
      file: `${changelogPath(locale).slice(1)}index.html`,
      route: { kind: 'changelog', locale } as const,
    })),
    { file: '404.html', route: { kind: 'notFound' } },
  ]
}
