import type { ComponentType } from 'react'

import type { Locale } from '../lesson/types'
import { Header } from '../notebook/Header'
import { Desk, type Task } from './Bench'
import type { Station, StationId } from './catalog'
import { Deliver } from './Deliver'
import { Guide } from './Guide'
import { Library } from './Library'
import { Mail } from './Mail'
import { Make } from './Make'
import { Ready } from './Ready'
import { Reception } from './Reception'
import { Save } from './Save'
import { Search } from './Search'
import { Stamp } from './Stamp'
import { View } from './View'

const lessons: Record<StationId, ComponentType<Task>> = {
  stamp: Stamp,
  view: View,
  twins: Library,
  loop: Mail,
  save: Save,
  ready: Ready,
  search: Search,
  form: Reception,
  make: Make,
  deliver: Deliver,
}

export function StudioPage({
  locale,
  station,
}: {
  readonly locale: Locale
  readonly station: Station | undefined
}) {
  const Lesson = station && lessons[station.id]
  return (
    <>
      <Header locale={locale} page="studio" station={station?.id} />
      {station && Lesson ? (
        <Desk key={locale + station.id} locale={locale} station={station}>
          <Lesson locale={locale} station={station} />
        </Desk>
      ) : (
        <Guide locale={locale} />
      )}
    </>
  )
}
