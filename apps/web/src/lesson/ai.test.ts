import { describe, expect, it } from 'vite-plus/test'

import { aiPrompt, fenced, helpAsks, inlineCode, type AiContext } from './ai'
import { lessonMarkdown, sequenceMarkdown } from './markdown'
import {
  initialPractice,
  practiceObserved,
  reducePractice,
  viewPractice,
  type PracticeAction,
} from './practice'
import { sequenceJa } from './sequence.ja'
import { variablesJa } from './variables.ja'

const ask = (id: string) => {
  const found = helpAsks('ja').find((candidate) => candidate.id === id)
  if (!found) throw new Error(id)
  return found
}

const predict = variablesJa.steps.findIndex((step) => step.id === 'predict')
const variables: AiContext = {
  locale: 'ja',
  activity: 'variables',
  title: variablesJa.title,
  path: '/ja/lessons/variables/',
  goal: variablesJa.goal,
  now: '10ステップ中 3「予想してみよう」',
  observed: 'もち → ちがうみたい',
  known: variablesJa.known,
  unknown: variablesJa.unknown,
  material: (answers) => lessonMarkdown(variablesJa, answers ? undefined : { at: predict }),
}

describe('AI prompts', () => {
  it('give a hint the step and what happened, but never the answer or later steps', () => {
    const text = aiPrompt(variables, ask('hint'), { shareDraft: false })
    expect(text).toContain('画面の言語: 日本語')
    expect(text).toContain('予想してみよう')
    expect(text).toContain('もち → ちがうみたい')
    expect(text).toContain('まだ数の計算')
    expect(text).not.toContain('(正解)')
    expect(text).not.toContain(variablesJa.steps[predict + 1]?.title)
    expect(text).not.toContain('catName = "たま"')
  })

  it('asks about the next experiment without claiming the learner is stuck after success', () => {
    const prompt = aiPrompt(
      { ...variables, now: '全部を確認できた', observed: '名前が変わった' },
      ask('hint'),
      { shareDraft: false },
    )
    expect(prompt).not.toContain('止まっています')
    expect(prompt).toContain('全部を確認できた')
    expect(prompt).toContain('名前が変わった')
  })

  it('give other requests the whole lesson', () => {
    const text = aiPrompt(variables, ask('exercise'), { shareDraft: false })
    expect(text).toContain('(正解)')
    expect(text).toContain('catName = "たま"')
  })

  it('include the line the learner wrote only when they choose to', () => {
    const practice: AiContext = {
      ...variables,
      code: { language: 'Python', fence: 'python', unit: 'line', draft: 'cat_name = "そら"' },
    }
    const without = aiPrompt(practice, ask('analogy'), { shareDraft: false })
    expect(without).toContain('コードの言語: Python')
    expect(without).not.toContain('cat_name = "そら"')
    expect(aiPrompt(practice, ask('analogy'), { shareDraft: true })).toContain(
      '私が書いた行: `cat_name = "そら"`',
    )
  })

  it.each([
    ['a value it ran', 'catName = "zq-unique-7";'],
    ['a typo it refused', 'catNmae = "zq-unique-7";'],
  ])('describe the practice result without %s unless the learner opts in', (_, line) => {
    const practice = variablesJa.practice
    if (!practice) throw new Error('practice')
    const state = (
      [{ type: 'edit', draft: line }, { type: 'run' }] satisfies PracticeAction[]
    ).reduce(
      (current, action) => reducePractice(practice, current, action),
      initialPractice(practice),
    )
    const context: AiContext = {
      ...variables,
      observed: practiceObserved(viewPractice(practice, state), 'ja'),
      code: { language: 'JavaScript', fence: 'js', unit: 'line', draft: line },
    }
    for (const ask of helpAsks('ja')) {
      const text = aiPrompt(context, ask, { shareDraft: false })
      expect(text).not.toContain('zq-unique-7')
      expect(text).not.toContain('catNmae')
    }
    const edited = reducePractice(practice, state, { type: 'edit', draft: 'catName = "x";' })
    expect(practiceObserved(viewPractice(practice, edited), 'ja')).toContain('まだ動かしていない')
    expect(aiPrompt(context, ask('hint'), { shareDraft: true })).toContain(line)
  })

  it('share a whole program and its output only on request, in fences nothing inside can close', () => {
    const draft = 'const fence = "```";\nconsole.log(fence)'
    const program: AiContext = {
      ...variables,
      code: { language: 'JavaScript', fence: 'js', unit: 'program', draft, output: '```\n' },
    }
    expect(aiPrompt(program, ask('hint'), { shareDraft: false })).not.toContain('const fence')
    const shared = aiPrompt(program, ask('hint'), { shareDraft: true })
    expect(shared).toContain(`私が書いたコード:\n\n\`\`\`\`js\n${draft}\n\`\`\`\``)
    expect(shared).toContain('動かしたときの出力:\n\n````text\n```\n````')
    expect(
      aiPrompt({ ...program, code: { ...program.code!, output: '' } }, ask('hint'), {
        shareDraft: true,
      }),
    ).toContain('（何も出力されませんでした）')
  })

  it('write any text as code without letting backticks or spaces change it', () => {
    expect(inlineCode('a = 1')).toBe('`a = 1`')
    expect(inlineCode('a = `b`')).toBe('`` a = `b` ``')
    expect(inlineCode(' x ')).toBe('`  x  `')
    expect(fenced('print(1)\n', 'python')).toBe('```python\nprint(1)\n```')
    expect(fenced('`````', 'text')).toBe('``````text\n`````\n``````')
  })

  it('leave out how each order ends from the sequence hint material', () => {
    expect(sequenceMarkdown(sequenceJa, false)).not.toContain(sequenceJa.stages.match.title)
    expect(sequenceMarkdown(sequenceJa)).toContain(sequenceJa.stages.match.title)
  })
})
