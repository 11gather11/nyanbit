import { findLesson, lessonPath, lessons } from './lesson/catalog'
import { locales, type Lesson, type Locale } from './lesson/types'

export type Route =
  | { readonly kind: 'home' }
  | { readonly kind: 'lesson'; readonly lesson: Lesson }
  | { readonly kind: 'notFound' }

export function parseRoute(pathname: string): Route {
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length === 0 || (parts.length === 1 && parts[0] === 'index.html'))
    return { kind: 'home' }
  const [locale, section, slug, rest] = parts
  if (parts.length === 3 || (parts.length === 4 && rest === 'index.html')) {
    if (isLocale(locale) && section === 'lessons' && slug !== undefined) {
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
  return route.kind === 'lesson' ? route.lesson.locale : 'ja'
}

export type Head = { readonly title: string; readonly description: string; readonly lang: Locale }

export function routeHead(route: Route): Head {
  switch (route.kind) {
    case 'home':
      return {
        title: 'Nyanbit（ニャンビット）｜猫と学ぶソフトウェア開発',
        description: '猫と一緒に、コードが動くしくみを1行ずつ確かめる無料のWeb教材。',
        lang: 'ja',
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
    { file: 'index.html', route: { kind: 'home' } },
    ...lessons.map((lesson) => ({
      file: `${lessonPath(lesson).slice(1)}index.html`,
      route: { kind: 'lesson', lesson } as const,
    })),
    { file: '404.html', route: { kind: 'notFound' } },
  ]
}
