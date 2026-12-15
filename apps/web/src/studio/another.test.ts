import { describe, expect, it } from 'vite-plus/test'

import { printed } from '../lesson/playground'
import { locales } from '../lesson/types'
import { realRun } from '../workshop/engine.testkit'
import { another } from './another'
import { stations, type StationId } from './catalog'

const chosen = {
  stamp: 'B',
  view: 'B',
  twins: 'B',
  loop: 'A',
  save: 'A',
  ready: 'A',
  search: 'B',
  form: 'B',
  make: 'A',
  deliver: 'A',
} satisfies Record<StationId, 'A' | 'B'>

describe.each(locales)('applying the same idea to a new task in %s', (locale) => {
  it.each(stations)('$id shows why a single happy path can be misleading', async (station) => {
    const task = another(station.id, locale)
    const solves = chosen[station.id]
    const other = solves === 'A' ? 'B' : 'A'
    const results = []
    for (const input of task.examples) {
      const run = async (body: string) => {
        const result = await realRun('js', input.setup + '\n' + body)
        expect(result.status, input.name).toBe('ok')
        return printed(result.output).trimEnd()
      }
      expect(await run(task[solves]), input.name).toBe(input.wanted)
      results.push((await run(task[other])) === input.wanted)
    }
    expect(results[0]).toBe(true)
    expect(results).toContain(false)
  })
})
