import { describe, expect, it } from 'vite-plus/test'

import {
  initialPractice,
  parseAssignment,
  reducePractice,
  syntaxes,
  viewPractice,
  type PracticeAction,
} from './practice'
import { variablesJa } from './variables.ja'

const { js, ts, python } = syntaxes

describe('reading the line a learner wrote', () => {
  it.each([
    [js, 'catName = "たま";', 'たま'],
    [js, "catName = 'たま'", 'たま'],
    [js, '  catName="たま" ; ', 'たま'],
    [js, 'catName = "「たま」";', '「たま」'],
    [ts, 'catName = "たま";', 'たま'],
    [python, 'cat_name = "たま"', 'たま'],
    [python, "cat_name = 'た\"ま'", 'た"ま'],
    [js, 'catName = "";', ''],
  ])('accepts a real string assignment: %s', (syntax, line, value) => {
    expect(parseAssignment(line, syntax)).toEqual({ ok: true, value })
  })

  it.each([
    [js, '', 'empty'],
    [js, 'catName ＝ "たま";', 'fullWidth'],
    [js, 'catName = “たま”;', 'fullWidth'],
    [js, 'let catName = "たま";', 'declared'],
    [python, 'let cat_name = "たま"', 'declared'],
    [ts, 'catName: string = "たま";', 'annotated'],
    [js, 'catName "たま";', 'noAssign'],
    [js, 'catName == "たま";', 'compare'],
    [js, 'catname = "たま";', 'name'],
    [js, 'cat_name = "たま";', 'name'],
    [python, 'catName = "たま"', 'name'],
    [js, 'catName = ;', 'noValue'],
    [js, 'catName = `たま`;', 'backtick'],
    [js, 'catName = たま;', 'unquoted'],
    [js, 'catName = "たま;', 'unclosed'],
    [js, 'catName = "たま\';', 'unclosed'],
    [js, 'catName = "た\\"ま";', 'escape'],
    [js, 'catName = "たま" + "x";', 'extra'],
    [js, 'catName = "たま"; alert(1)', 'extra'],
    [js, 'catName = "あいうえおかきくけこさしす";', 'tooLong'],
  ])('refuses %s %j as %s', (syntax, line, error) => {
    expect(parseAssignment(line, syntax)).toMatchObject({ ok: false, error })
  })
})

describe('practice progress', () => {
  const practice = variablesJa.practice
  if (!practice) throw new Error('the variables lesson has a practice')
  const play = (...actions: PracticeAction[]) =>
    viewPractice(
      practice,
      actions.reduce(
        (state, action) => reducePractice(practice, state, action),
        initialPractice(practice),
      ),
    )

  it('reaches the goal only after the goal value is run', () => {
    const line = `catName = "${practice.goal}";`
    expect(play({ type: 'edit', draft: line }).outcome).toBe('notRun')
    expect(play({ type: 'edit', draft: line }, { type: 'run' })).toMatchObject({
      outcome: 'reached',
      value: practice.goal,
      stale: false,
    })
  })

  it('keeps the tag on the last run while an edit has not run yet', () => {
    const view = play(
      { type: 'edit', draft: 'catName = "そら";' },
      { type: 'run' },
      { type: 'edit', draft: 'catName = "たま' },
    )
    expect(view).toMatchObject({ outcome: 'ran', value: 'そら', stale: true })
  })

  it('shows no value when the line was refused', () => {
    expect(play({ type: 'edit', draft: 'catName = たま;' }, { type: 'run' })).toMatchObject({
      outcome: 'error',
      value: undefined,
    })
  })
})
