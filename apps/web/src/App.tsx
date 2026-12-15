import { useCallback, useEffect, useState } from 'react'

import { NavigateContext, revealHash } from './components/Link'
import { SiteFooter } from './components/SiteFooter'
import { ExperimentPage } from './experiments'
import { FirstJob } from './first-job/FirstJob'
import { GraduationPage } from './graduation'
import { useMusic, type MusicArea } from './music'
import { NotebookPage } from './notebook/NotebookPage'
import { NotebookProvider } from './notebook/session'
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
import { ProjectProvider } from './studio/project'
import { StudioPage } from './studio/StudioPage'
import { WorkshopPage } from './workshop'

function soundtrack(route: Route): MusicArea | undefined {
  switch (route.kind) {
    case 'first':
    case 'home':
    case 'notebook':
    case 'studio':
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
      return ['input-output', 'state', 'save'].includes(route.guide.slug) ? 'trail' : 'forest'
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
    addEventListener('hashchange', revealHash)
    return () => {
      removeEventListener('popstate', onPop)
      removeEventListener('hashchange', revealHash)
    }
  }, [])

  useEffect(revealHash, [path])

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
      <ProjectProvider>
        <NotebookProvider>
          {route.kind === 'first' && <FirstJob key={path} locale={route.locale} />}
          {route.kind === 'studio' && <StudioPage locale={route.locale} station={route.station} />}
          {route.kind === 'home' && <HomePage locale={route.locale} />}
          {route.kind === 'notebook' && <NotebookPage locale={route.locale} />}
          {route.kind === 'map' && <MapPage key={path} locale={route.locale} />}
        </NotebookProvider>
      </ProjectProvider>
      {route.kind === 'changelog' && <ChangelogPage key={path} locale={route.locale} />}
      {route.kind === 'firstSteps' && <FirstStepsPage key={path} guide={route.guide} />}
      {route.kind === 'sequence' && <SequencePage key={path} guide={route.guide} />}
      {route.kind === 'playground' && <PlaygroundPage key={path} guide={route.guide} />}
      {route.kind === 'experiment' && <ExperimentPage key={path} guide={route.guide} />}
      {route.kind === 'graduation' && <GraduationPage key={path} guide={route.guide} />}
      {route.kind === 'workshop' && <WorkshopPage key={path} guide={route.guide} />}
      {route.kind === 'lesson' && <LessonPage key={path} lesson={route.lesson} />}
      {route.kind === 'notFound' && <NotFoundPage />}
      {route.kind !== 'first' && <SiteFooter locale={routeLocale(route)} />}
    </NavigateContext>
  )
}
