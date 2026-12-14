import { useCallback, useEffect, useState } from 'react'

import { NavigateContext } from './components/Link'
import { SiteFooter } from './components/SiteFooter'
import { ExperimentPage } from './experiments'
import { GraduationPage } from './graduation'
import { useMusic, type MusicArea } from './music'
import { ChangelogPage } from './pages/ChangelogPage'
import { FirstStepsPage } from './pages/FirstStepsPage'
import { HomePage } from './pages/HomePage'
import { LessonPage } from './pages/LessonPage'
import { MapPage } from './pages/MapPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PlaygroundPage } from './pages/PlaygroundPage'
import { SequencePage } from './pages/SequencePage'
import { parseRoute, routeHead, routeLocale, type Route } from './routes'
import { useSettings } from './settings'
import { WorkshopPage } from './workshop'

function soundtrack(route: Route): MusicArea | undefined {
  switch (route.kind) {
    case 'home':
    case 'changelog':
    case 'notFound':
      return undefined
    case 'map':
      return 'map'
    case 'firstSteps':
      return 'meadow'
    case 'sequence':
      return 'trail'
    case 'experiment':
      return route.guide.slug === 'conditions' || route.guide.slug === 'counterexample'
        ? 'forest'
        : 'trail'
    default:
      return 'forest'
  }
}

function Music({ area }: { readonly area: MusicArea }) {
  const [settings] = useSettings()
  useMusic(area, settings)
  return null
}

export function App({ initialPath }: { readonly initialPath: string }) {
  const [path, setPath] = useState(initialPath)

  useEffect(() => {
    const onPop = () => setPath(location.pathname)
    addEventListener('popstate', onPop)
    return () => removeEventListener('popstate', onPop)
  }, [])

  const navigate = useCallback((to: string) => {
    history.pushState(null, '', to)
    setPath(location.pathname)
    scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    const head = routeHead(parseRoute(path))
    document.title = head.title
    document.documentElement.lang = head.lang
    const description =
      document.querySelector('meta[name="description"]') ??
      document.head.appendChild(document.createElement('meta'))
    description.setAttribute('name', 'description')
    description.setAttribute('content', head.description)
  }, [path])

  const route = parseRoute(path)
  const area = soundtrack(route)
  return (
    <NavigateContext value={navigate}>
      {area && <Music area={area} />}
      {route.kind === 'home' && <HomePage />}
      {route.kind === 'map' && <MapPage key={path} locale={route.locale} />}
      {route.kind === 'changelog' && <ChangelogPage key={path} locale={route.locale} />}
      {route.kind === 'firstSteps' && <FirstStepsPage key={path} guide={route.guide} />}
      {route.kind === 'sequence' && <SequencePage key={path} guide={route.guide} />}
      {route.kind === 'playground' && <PlaygroundPage key={path} guide={route.guide} />}
      {route.kind === 'experiment' && <ExperimentPage key={path} guide={route.guide} />}
      {route.kind === 'graduation' && <GraduationPage key={path} guide={route.guide} />}
      {route.kind === 'workshop' && <WorkshopPage key={path} guide={route.guide} />}
      {route.kind === 'lesson' && <LessonPage key={path} lesson={route.lesson} />}
      {route.kind === 'notFound' && <NotFoundPage />}
      <SiteFooter locale={routeLocale(route)} />
    </NavigateContext>
  )
}
