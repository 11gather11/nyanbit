import { describe, expect, it } from 'vite-plus/test'

import { cleanNote, defaultLogic, defaultProject, parseCatName, parseProject } from './model'

const roundTrip = (value: unknown) => parseProject(JSON.parse(JSON.stringify(value)))

describe('reading a saved or imported project', () => {
  it('reads back a project exactly as it was written', () => {
    const project = {
      ...defaultProject('もち'),
      playtests: [{ choices: ['play', 'play', 'play'], ended: { end: 'lost', stat: 'full' } }],
      note: '勝ち負けを分けたのは\nルール1',
    }
    expect(roundTrip(project)).toEqual(project)
  })

  it.each([
    ['a value outside 0 to 10', { start: { ...defaultLogic.start, joy: 11 } }],
    ['a change larger than 3', { daily: { ...defaultLogic.daily, full: -4 } }],
    ['a fraction', { goal: { ...defaultLogic.goal, reach: 9.5 } }],
    ['no buttons', { actions: [] }],
    ['the same button twice', { actions: ['feed', 'feed'] }],
    ['an unknown button', { actions: ['feed', 'dance'] }],
    ['more than four rules', { rules: Array(5).fill(defaultLogic.rules[0]) }],
    ['an unknown comparison', { rules: [{ ...defaultLogic.rules[0], compare: '<' }] }],
  ])('refuses rules with %s', (_, change) => {
    const project = defaultProject('もち')
    expect(
      roundTrip({ ...project, game: { ...project.game, logic: { ...defaultLogic, ...change } } }),
    ).toBeUndefined()
  })

  it('drops a test record it cannot read but keeps the game', () => {
    const project = {
      ...defaultProject('もち'),
      playtests: [
        { choices: ['dance'], ended: { end: 'win' } },
        { choices: ['pet'], ended: { end: 'timeUp' } },
      ],
    }
    expect(roundTrip(project)?.playtests).toEqual([{ choices: ['pet'], ended: { end: 'timeUp' } }])
  })
})

describe('text the learner types', () => {
  it('takes a short one-line name and removes invisible characters', () => {
    expect(parseCatName('  きな\u200bこ  ')).toBe('きなこ')
    expect(parseCatName('もち\nたま')).toBe('もち たま')
    expect(parseCatName('\u202eabc')).toBe('abc')
    expect(parseCatName('   ')).toBeUndefined()
    expect(parseCatName('123456789')).toBeUndefined()
    expect(parseCatName('🐈\u200d⬛ねこ')).toBe('🐈\u200d⬛ねこ')
  })

  it('keeps line breaks in the note and stops at 400 characters', () => {
    expect(cleanNote('一行目\r\n二行目\u0007')).toBe('一行目\n二行目')
    expect([...cleanNote('あ'.repeat(500))]).toHaveLength(400)
  })
})
