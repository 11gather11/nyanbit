import { useCallback, useEffect, useState } from 'react'

import { NavigateContext } from './components/Link'
import { FirstStepsPage } from './pages/FirstStepsPage'
import { HomePage } from './pages/HomePage'
import { LessonPage } from './pages/LessonPage'
import { MapPage } from './pages/MapPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PlaygroundPage } from './pages/PlaygroundPage'
import { SequencePage } from './pages/SequencePage'
import { parseRoute, routeHead } from './routes'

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
  return (
    <NavigateContext value={navigate}>
      {route.kind === 'home' && <HomePage />}
      {route.kind === 'map' && <MapPage key={path} locale={route.locale} />}
      {route.kind === 'firstSteps' && <FirstStepsPage key={path} guide={route.guide} />}
      {route.kind === 'sequence' && <SequencePage key={path} guide={route.guide} />}
      {route.kind === 'playground' && <PlaygroundPage key={path} guide={route.guide} />}
      {route.kind === 'lesson' && <LessonPage key={path} lesson={route.lesson} />}
      {route.kind === 'notFound' && <NotFoundPage />}
    </NavigateContext>
  )
}
